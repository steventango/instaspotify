(async () => {
    const limit = 12 * 2;
    console.log("%c[instaplaylist] Starting music extraction...", "color: #1DB954; font-weight: bold; font-size: 14px;");

    const username = window.location.pathname.split('/').filter(x => x).pop();
    if (!username) {
        console.error("[instaplaylist] Could not determine username from URL. Please ensure you are on a profile page.");
        return;
    }

    console.log(`[instaplaylist] Target profile: ${username}`);

    async function fetchTimeline(targetUsername, after = null) {
        const doc_id = "25527272973595523";
        const batchSize = 12;
        const variables = {
            "after": after,
            "before": null,
            "data": {
                "count": batchSize,
                "include_reel_media_seen_timestamp": true,
                "include_relationship_info": true,
                "latest_besties_reel_media": true,
                "latest_reel_media": true
            },
            "first": batchSize,
            "last": null,
            "username": targetUsername
        };

        const url = `https://www.instagram.com/graphql/query?doc_id=${doc_id}&variables=${encodeURIComponent(JSON.stringify(variables))}`;

        try {
            const resp = await fetch(url, {
                headers: {
                    "x-ig-app-id": "936619743392459",
                    "x-asbd-id": "359341",
                    "x-requested-with": "XMLHttpRequest"
                },
                credentials: "include"
            });
            const json = await resp.json();
            const connection = json.data?.xdt_api__v1__feed__user_timeline_graphql_connection;
            return {
                edges: connection?.edges || [],
                pageInfo: connection?.page_info || { has_next_page: false, end_cursor: null }
            };
        } catch (e) {
            console.error(`[instaplaylist] Failed to fetch timeline: ${e}`);
            return { edges: [], pageInfo: { has_next_page: false, end_cursor: null } };
        }
    }

    async function fetchMediaInfo(mediaId) {
        const url = `https://www.instagram.com/api/v1/media/${mediaId}/info/`;
        try {
            const resp = await fetch(url, {
                headers: {
                    "x-ig-app-id": "936619743392459",
                    "x-asbd-id": "359341",
                    "x-requested-with": "XMLHttpRequest"
                },
                credentials: "include"
            });
            const json = await resp.json();
            return json.items?.[0];
        } catch (e) {
            return null;
        }
    }

    function extractMusic(item) {
        if (!item) return null;

        // Comprehensive check of all known music metadata paths
        const musicInfo = item.music_metadata?.music_info || // Carousel/Standard
            item.clips_metadata?.music_info || // Reels/Clips
            item.music_info;                   // Top-level fallback

        if (musicInfo) {
            const track = musicInfo.music_asset_info || musicInfo;
            if (track.title) {
                return {
                    title: track.title,
                    artist: track.display_artist || track.artist_name || "Unknown Artist"
                };
            }
        }
        return null;
    }

    let processedCount = 0;
    let afterCursor = null;
    let hasNextPage = true;
    const results = [];

    while (processedCount < limit && hasNextPage) {
        console.log(`[instaplaylist] Fetching next batch of posts... (After: ${afterCursor || 'start'})`);
        const { edges, pageInfo } = await fetchTimeline(username, afterCursor);

        hasNextPage = pageInfo.has_next_page;
        afterCursor = pageInfo.end_cursor;

        if (edges.length === 0) {
            console.log("[instaplaylist] No more posts found.");
            break;
        }

        // Interleave: process this batch immediately
        for (const edge of edges) {
            if (processedCount >= limit) break;

            const node = edge.node;
            const mediaId = node.pk || node.id;
            const shortcode = node.code || node.shortcode;
            processedCount++;

            console.log(`[instaplaylist] [${processedCount}/${limit}] Checking ${shortcode}...`);

            try {
                const item = await fetchMediaInfo(mediaId);
                const music = extractMusic(item);

                if (music) {
                    const resultString = `${music.artist} - ${music.title}`;
                    console.log(`%c[MATCH] ${resultString} (${shortcode})`, "color: #1DB954; font-weight: bold;");
                    results.push(resultString);
                }
            } catch (e) {
                console.warn(`[instaplaylist] Failed to process ${shortcode}:`, e);
            }

            // Realistic delay between individual media info fetches
            await new Promise(r => setTimeout(r, 1000 + Math.random() * 500));
        }

        // Realistic delay between timeline paging requests
        if (hasNextPage && processedCount < limit) {
            console.log("[instaplaylist] Batch complete. Waiting for next page...");
            await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));
        }
    }

    console.log("\n%c[instaplaylist] EXTRACTION COMPLETE", "color: #1DB954; font-weight: bold; font-size: 14px;");
    if (results.length > 0) {
        console.log("[instaplaylist] Music found:");
        console.log(results.join("\n"));
        console.log("\nCopy-paste these results into [TuneMyMusic](https://www.tunemymusic.com/transfer) or similar services.");
    } else {
        console.log("[instaplaylist] No music metadata found in accessible posts.");
    }
})();
