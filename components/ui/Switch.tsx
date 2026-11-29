/** Figma: Switch. 48 x 24; off is an outlined pill with a black knob, on is magenta. */
export default function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-12 h-6 rounded-full flex-shrink-0 transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-irn' : 'bg-transparent ring-1 ring-inset ring-black'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full shadow-md transition-transform duration-200 ${
          checked ? 'bg-white translate-x-6' : 'bg-black translate-x-0'
        }`}
      />
    </button>
  )
}

