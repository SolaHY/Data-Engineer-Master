import { marked } from 'marked'

marked.setOptions({ gfm: true, breaks: false })

/** 教材 markdown を HTML 文字列に変換（コンテンツは自前で管理しているため信頼可能） */
export function renderMarkdown(md: string): string {
  return marked.parse(md) as string
}
