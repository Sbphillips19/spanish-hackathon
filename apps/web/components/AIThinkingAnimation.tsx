'use client';

export default function AIThinkingAnimation() {
  return (
    <div className="flex items-center gap-3 p-6 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-xl">
      <div className="relative w-16 h-16">
        {/* Brain icon with pulse */}
        <div className="absolute inset-0 flex items-center justify-center text-4xl animate-pulse">
          🧠
        </div>
        {/* Thinking circles */}
        <div className="absolute top-0 right-0 w-3 h-3 bg-white rounded-full animate-thinking-1"></div>
        <div className="absolute top-2 right-4 w-2 h-2 bg-white/80 rounded-full animate-thinking-2"></div>
        <div className="absolute top-4 right-2 w-2 h-2 bg-white/60 rounded-full animate-thinking-3"></div>
      </div>

      <div className="flex-1 text-white">
        <div className="font-bold text-lg mb-1">Analyzing my teaching performance...</div>
        <div className="text-sm text-white/90 space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span>Reviewing your last 10 lessons...</span>
          </div>
          <div className="flex items-center gap-2 animation-delay-500">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <span>Detecting patterns in your reactions...</span>
          </div>
          <div className="flex items-center gap-2 animation-delay-1000">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
            <span>Updating my teaching strategy...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
