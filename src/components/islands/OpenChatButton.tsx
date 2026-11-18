export default function OpenChatButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent('aquastays:open-chat'))}
      class="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-navy-dark hover:bg-gold/90"
    >
      Ask the AI planner
    </button>
  );
}
