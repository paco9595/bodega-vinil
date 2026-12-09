import { requireUser } from "@/app/api/_lib/auth";
import { getFetchDiscogs } from "@/utils/fetchDiscogs";
import { createClient } from "@/utils/supabase/server";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    const { id: userId } = await requireUser(request);
    const { masterId: id, owned } = await request.json();
    if (!id) {
        return new Response(JSON.stringify({ error: 'Missing id', message: 'Missing id' }), { status: 400 })
    }
    const discogsId = Number(id)
    if (!Number.isInteger(discogsId)) {
        return new Response(JSON.stringify({ error: 'Invalid id', message: 'Invalid id' }), { status: 400 })
    }
    const supabase = await createClient()

    // Si el disco ya está guardado no se inserta otra fila:
    // de wishlist a colección se actualiza `owned`, en cualquier otro caso se devuelve la fila existente.
    const { data: existing, error: existingError } = await supabase
        .from('vinyls')
        .select('*')
        .eq('user_id', userId)
        .eq('discogs_id', discogsId)
        .order('owned', { ascending: false })
        .limit(1)
    if (existingError) {
        return new Response(JSON.stringify({ error: existingError, message: 'Error al insertar el vinilo' }), { status: 500 })
    }
    if (existing && existing.length > 0) {
        const [vinyl] = existing
        if (owned && !vinyl.owned) {
            const { data, error } = await supabase
                .from('vinyls')
                .update({ owned: true })
                .eq('id', vinyl.id)
                .eq('user_id', userId)
                .select()
            if (error) {
                return new Response(JSON.stringify({ error, message: 'Error al actualizar el vinilo' }), { status: 500 })
            }
            return new Response(JSON.stringify(data), { status: 200 })
        }
        return new Response(JSON.stringify(existing), { status: 200 })
    }

    const releaseMaster = await getFetchDiscogs(`https://api.discogs.com/masters/${discogsId}`)
    const { data, error } = await supabase.from('vinyls').insert([
        {
            artist: releaseMaster.artists?.[0].name ?? 'Unknown Artist',
            cover_image: releaseMaster.images?.[0].uri ?? '',
            discogs_id: discogsId,
            format: 'vinyl',
            owned: owned,
            release_data: releaseMaster,
            title: releaseMaster.title,
            user_id: userId,
            year: releaseMaster.year?.toString() ?? ''
        }
    ]).select()
    if (error) {
        return new Response(JSON.stringify({ error, message: 'Error al insertar el vinilo' }), { status: 500 })
    }
    return new Response(JSON.stringify(data), { status: 200 })
}
