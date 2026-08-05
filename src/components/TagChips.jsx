import { tagInfo } from '../lib/tags'
import './TagChips.css'

export default function TagChips({ tags, lookup = tagInfo, onClickTag }) {
  if (!tags || tags.length === 0) return null

  return (
    <div className="tag-chips">
      {tags.map((value) => {
        const tag = lookup(value)
        const Element = onClickTag ? 'button' : 'span'
        return (
          <Element
            key={value}
            type={onClickTag ? 'button' : undefined}
            className="tag-chip"
            style={{ '--tag-color': tag.color }}
            onClick={onClickTag ? () => onClickTag(value) : undefined}
          >
            {tag.label}
          </Element>
        )
      })}
    </div>
  )
}
