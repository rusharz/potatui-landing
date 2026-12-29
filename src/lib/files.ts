// Short extracts from potatui's own source, for the miniature to open.
export const files: Record<string, string> = {
	'src/app/find.blood': `/// Find in the file that is shown.
namespace potatui

/// Where \`q\` is in \`text\`. A query without capitals matches both cases.
pub fn matches(text: str, q: str) -> Vec<u64> {
    let out: Vec<u64> = []
    if q.len() == 0 { return out }
    let small = std.text.ascii_lower_str(q) == q
    let hay = if small { std.text.ascii_lower_str(text) } else { text.clone() }
    let from: u64 = 0
    loop {
        let at = hay.find_from(q, from) ?? break
        out.push(at)
        from = at + q.len()
    }
    out
}`,
	'src/view/geometry.blood': `/// Areas of the screen, and what a click in each one means.
namespace potatui

@derive(Copy, Eq)
pub struct Rect { pub x: u64 = 0, pub y: u64 = 0, pub w: u64 = 0, pub h: u64 = 0 }

pub fn Rect.has(r: Rect, x: u64, y: u64) -> bool { x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h }

/// \`a - b\`, or 0 where that would be negative.
pub fn less(a: u64, b: u64) -> u64 { if a > b { a - b } else { 0 } }

/// What is under the pointer.
@derive(Copy, Eq)
pub enum Hit {
    None
    Menu
    Tab(u64)
    TabClose(u64)`,
	'src/view/theme.blood': `/// Colours, and the themes that come with the editor.
namespace potatui

/// A foreground colour and attributes for a syntax capture such as \`string.escape\`.
@derive(Copy, Eq)
pub struct Ink { pub rgb: u32, pub bold: bool = false, pub italic: bool = false }`,
	'README.md': `# potatui

A mouse-first code editor for the terminal.
Click, drag, scroll and right-click as you
would in a desktop editor, with the shortcuts
you already know. No modes to learn.`
};

export interface Node { path: string; name: string; depth: number; dir: boolean }
export const tree: Node[] = [
	{ path: 'src', name: 'src', depth: 0, dir: true },
	{ path: 'src/app', name: 'app', depth: 1, dir: true },
	{ path: 'src/app/find.blood', name: 'find.blood', depth: 2, dir: false },
	{ path: 'src/view', name: 'view', depth: 1, dir: true },
	{ path: 'src/view/geometry.blood', name: 'geometry.blood', depth: 2, dir: false },
	{ path: 'src/view/theme.blood', name: 'theme.blood', depth: 2, dir: false },
	{ path: 'README.md', name: 'README.md', depth: 0, dir: false }
];
