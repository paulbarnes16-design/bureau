/** Figma: Navigation title. Title in Monument Wide Bold 15 with a 24px close cross, used at the top of the mobile input sheet. */
export default function NavigationTitle({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center gap-4 py-2">
      <h2 className="flex-1 pt-2 text-card-title text-black">{title}</h2>
      <button type="button" onClick={onClose} className="text-black" aria-label="Close">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
        </svg>
      </button>
    </div>
  )
}
