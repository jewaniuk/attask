/** One run of a title: plain text, or code that was between backticks. */
export interface TitlePart {
    /** The run's text, backticks removed. */
    text: string;
    /** Whether the run was between backticks. */
    code: boolean;
}

/**
 * Splits a title on backticks into plain and code runs, like markdown in-line code.
 *
 * Args:
 *     title: the task or project title.
 *
 * Returns:
 *     The runs in order, empty ones left out. An unpaired backtick stays in the plain text.
 */
export function splitCode(title: string): TitlePart[] {
    const pieces = title.split("`");
    // an even count means an odd number of backticks, so the last one has no partner
    if (pieces.length % 2 === 0) {
        const last = pieces.pop() as string;
        pieces[pieces.length - 1] += "`" + last;
    }
    const parts: TitlePart[] = [];
    pieces.forEach((text, i) => {
        if (text !== "") parts.push({ text, code: i % 2 === 1 });
    });
    return parts;
}
