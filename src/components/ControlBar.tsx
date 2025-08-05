export default function ControlBar({
  isRecording,
  onToggle,
  onReset
}: {
  isRecording: boolean;
  onToggle: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onToggle}
        className={`flex-1 px-4 py-2 rounded text-white font-semibold transition ${
          isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
        }`}
      >
        {isRecording ? 'Stop Recording' : 'Start Recording'}
      </button>
      <button
        onClick={onReset}
        className="text-sm text-gray-500 hover:underline"
      >
        Reset
      </button>
    </div>
  );
}
