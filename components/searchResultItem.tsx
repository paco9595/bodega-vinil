import { DiscogsRelease } from "@/lib/types/DiscogsRelease";
import { useState } from "react";
import { Heart, Plus } from "lucide-react";
import { AlbumDrawer } from "./card";
import { addToCollectionFromSearch } from "@/hooks/useWistList";
import { motion } from "framer-motion";

interface SearchResultItemProps {
    album: DiscogsRelease;
    initialInCollection?: boolean;
    initialInWishlist?: boolean;
}

export function SearchResultItem({ album, initialInCollection = false, initialInWishlist = false }: SearchResultItemProps) {
    const [inCollection, setInCollection] = useState(initialInCollection);
    const [inWishlist, setInWishlist] = useState(initialInWishlist);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-4 p-3 rounded-2xl bg-zinc-900/50 hover:bg-zinc-900 transition-colors"
        >
            <AlbumDrawer album={album as any} initialInCollection={initialInCollection} initialInWishlist={initialInWishlist}>
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img
                        src={album?.cover_image || ''}
                        alt={album.title}
                        className="w-16 h-16 rounded-lg object-cover shadow-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0 text-left">
                        <p className="font-medium text-sm line-clamp-1">{album.title}</p>
                        <p className="text-xs text-zinc-400">{album.artists?.[0].name}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                            {album?.year} • {album?.id}
                        </p>
                    </div>
                </div>
            </AlbumDrawer>
            <div className="flex gap-2 shrink-0">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (inCollection) return;
                        setInCollection(true);
                        setInWishlist(false);
                        addToCollectionFromSearch(album.id, true);
                    }}
                    className={`p-2 rounded-lg transition-colors ${inCollection
                        ? 'bg-amber-500 text-white'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                        }`}
                >
                    <Plus className="w-4 h-4" />
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (inWishlist || inCollection) return;
                        setInWishlist(true);
                        addToCollectionFromSearch(album.id, false);
                    }}
                    className={`p-2 rounded-lg transition-colors ${inWishlist
                        ? 'bg-red-500 text-white'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                        }`}
                >
                    <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
                </button>
            </div>
        </motion.div>
    );
}