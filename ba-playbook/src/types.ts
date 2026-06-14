export interface ChecklistItem {
  id: string
  text: string
}

export interface Template {
  id: string
  title: string
  content: string
}

export interface ContentBlock {
  type: 'heading' | 'paragraph' | 'list' | 'ordered-list' | 'tip' | 'warning' | 'steps' | 'table'
  text?: string
  items?: string[]
  rows?: string[][]
  headers?: string[]
}

export interface PlaybookSection {
  id: string
  title: string
  category: string
  icon: string
  description: string
  blocks: ContentBlock[]
  checklist?: ChecklistItem[]
  templates?: Template[]
}

export interface Category {
  id: string
  title: string
  icon: string
}
