import { NextRequest, NextResponse } from 'next/server';
import { photoPath, references, type Photo } from '@/lib/media';
import sharp from 'sharp';
import { AdminAuthError, requireAdminAccess } from '@/utils/supabase/admin-auth';

export const maxDuration = 60;

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB (Next.js App Router multipart limit is ~4.5MB)
const MAX_WIDTH = 1920;
const WEBP_QUALITY = 82;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const SAFE_FOLDER = /^(main|gallery|guides|general)$/;

type Client = Awaited<ReturnType<typeof requireAdminAccess>>['supabase'];

// Include unpublished drafts and inactive packages. A failed read must stop deletion.
async function readReferences(client: Client) {
    const sources = [
        ['Journey', 'packages', 'id,image_url,gallery_images'],
        ['Guide', 'guides', 'id,featured_image,content'],
        ['Email', 'email_campaigns', 'id,content'],
        ['Settings', 'site_settings', 'id,content'],
    ];
    return Object.fromEntries(
        await Promise.all(
            sources.map(async ([name, table, columns]) => {
                let text = '';
                for (let offset = 0; ;) {
                    const { data, error } = await client
                        .from(table)
                        .select(columns)
                        .order('id')
                        .range(offset, offset + 99);
                    if (error || !Array.isArray(data)) throw error || new Error('Missing reference data');
                    text += JSON.stringify(data).replace(/%2f/gi, '/').replaceAll('\\/', '/');
                    if (data.length < 100) break;
                    offset += data.length;
                }
                return [name, text] as const;
            }),
        ),
    );
}

export async function GET() {
    try {
        const { supabase } = await requireAdminAccess();
        const bucket = supabase.storage.from('journey-images');
        const photos: Photo[] = [];
        const folders = [''];
        const sources = await readReferences(supabase);
        for (const folder of folders) {
            for (let offset = 0; ; offset += 100) {
                const { data, error } = await bucket.list(folder, {
                    limit: 100,
                    offset,
                    sortBy: { column: 'name', order: 'asc' },
                });
                if (error || !Array.isArray(data)) throw error || new Error('Unable to list photos');
                for (const item of data) {
                    const path = folder ? folder + '/' + item.name : item.name;
                    if (!item.id && /^[a-z0-9_-]+$/i.test(item.name)) folders.push(path);
                    else if (item.id && photoPath.test(path))
                        photos.push({
                            path,
                            url: bucket.getPublicUrl(path).data.publicUrl,
                            created: item.created_at,
                            size: item.metadata?.size || 0,
                            usage: references(path, sources),
                        });
                }
                if (data.length < 100) break;
            }
        }
        photos.sort((a, b) => b.created.localeCompare(a.created));
        return NextResponse.json(photos, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        if (error instanceof AdminAuthError)
            return NextResponse.json({ error: error.message }, { status: error.status });
        console.error('Media library error', error);
        return NextResponse.json({ error: 'Unable to load photographs and check usage.' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const { supabase } = await requireAdminAccess();

        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const folder = ((formData.get('folder') as string) || 'general').replace(/^\/+|\/+$/g, '');
        if (!SAFE_FOLDER.test(folder) || folder.includes('..')) {
            return NextResponse.json({ error: 'Invalid folder path' }, { status: 400 });
        }

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}` },
                { status: 400 },
            );
        }

        // Validate size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB` },
                { status: 400 },
            );
        }

        // Read file buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Optimize with sharp: resize + convert to WebP
        const optimized = await sharp(buffer)
            .rotate()
            .resize(MAX_WIDTH, undefined, {
                withoutEnlargement: true,
                fit: 'inside',
            })
            .webp({ quality: WEBP_QUALITY })
            .toBuffer();

        // Generate unique filename
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const filename = `${folder}/${timestamp}-${randomSuffix}.webp`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage.from('journey-images').upload(filename, optimized, {
            contentType: 'image/webp',
            cacheControl: '31536000', // 1 year cache
            upsert: false,
        });

        if (uploadError) {
            console.error('Upload error:', uploadError);
            return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
        }

        // Get public URL
        const {
            data: { publicUrl },
        } = supabase.storage.from('journey-images').getPublicUrl(filename);

        return NextResponse.json({
            url: publicUrl,
            path: filename,
            originalSize: file.size,
            optimizedSize: optimized.length,
            savedPercent: Math.round((1 - optimized.length / file.size) * 100),
        });
    } catch (error) {
        if (error instanceof AdminAuthError) {
            return NextResponse.json({ error: error.message }, { status: error.status });
        }
        console.error('Image upload error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { supabase } = await requireAdminAccess();

        const { path } = await request.json();
        if (!path) {
            return NextResponse.json({ error: 'No path provided' }, { status: 400 });
        }

        const normalizedPath = String(path).replace(/^\/+/, '');
        if (!photoPath.test(normalizedPath)) {
            return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
        }

        const usage = references(normalizedPath, await readReferences(supabase));
        if (usage.length)
            return NextResponse.json({ error: 'Still in use by ' + usage.join(', ') }, { status: 409 });

        const { data, error } = await supabase.storage.from('journey-images').remove([normalizedPath]);

        if (error) {
            console.error('Delete error:', error);
            return NextResponse.json({ error: 'Failed to delete image' }, { status: 500 });
        }

        if (!data?.length)
            return NextResponse.json({ error: 'Image not found or deletion denied.' }, { status: 404 });
        return NextResponse.json({ success: true });
    } catch (error) {
        if (error instanceof AdminAuthError) {
            return NextResponse.json({ error: error.message }, { status: error.status });
        }
        console.error('Image delete error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
