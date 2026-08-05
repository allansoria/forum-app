import './TagPicker.css'

export default function TagPicker({ options, value, onChange }) {
  function toggle(tagValue) {
    if (value.includes(tagValue)) {
      onChange(value.filter((t) => t !== tagValue))
    } else {
      onChange([...value, tagValue])
    }
  }

  return (
    <div className="tag-picker" role="group">
      {options.map((tag) => {
        const active = value.includes(tag.value)
        return (
          <button
            key={tag.value}
            type="button"
            className={`tag-picker-chip ${active ? 'is-active' : ''}`}
            style={{ '--tag-color': tag.color }}
            aria-pressed={active}
            onClick={() => toggle(tag.value)}
          >
            {tag.label}
          </button>
        )
      })}
    </div>
  )
}
