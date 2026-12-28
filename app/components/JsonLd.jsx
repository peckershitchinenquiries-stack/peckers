// JSON.stringify leaves "<" alone, so CMS text containing "</script>" could
// close the tag and run as code. The escaped form means the same thing in JSON.
const toSafeJson = (item) => JSON.stringify(item).replace(/</g, "\\u003c");

/**
 * Renders one or more JSON-LD blocks. Pass either a single object or an array.
 */
export default function JsonLd({ data }) {
    if (!data) return null;
    const items = Array.isArray(data) ? data : [data];
    return (
        <>
            {items.map((item, i) =>
                item ? (
                    <script
                        key={i}
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{ __html: toSafeJson(item) }}
                    />
                ) : null,
            )}
        </>
    );
}
