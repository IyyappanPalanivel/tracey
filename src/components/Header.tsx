export default function Header({ isRecording }: { isRecording: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-lg font-bold">🎥 Tracey</h1>
      <span className={`text-xs px-2 py-0.5 rounded-full ${isRecording ? 'bg-red-100 text-red-600' : 'bg-gray-200 text-gray-600'}`}>
        {isRecording ? 'Recording' : 'Idle'}
      </span>
    </div>
  );
}
