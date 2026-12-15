// Runs in the page's world before its scripts. Teams asks for the microphone with the browser's
// automatic gain control off and adds no gain of its own, so a quiet microphone stays quiet.
// Every audio request and constraint change of the page gets autoGainControl: true; the rest
// (echo cancellation and noise suppression off, which Teams does itself) stays as asked.
(() => {
	'use strict';

	const withAgc = (audio) => {
		if (!audio || typeof audio !== 'object') return audio;
		const out = { ...audio, autoGainControl: true };
		if (Array.isArray(audio.advanced)) {
			out.advanced = audio.advanced.map(({ autoGainControl, ...set }) => set);
		}
		return out;
	};

	const getUserMedia = MediaDevices.prototype.getUserMedia;
	MediaDevices.prototype.getUserMedia = function (constraints) {
		if (constraints && typeof constraints === 'object' && 'audio' in constraints) {
			constraints = { ...constraints, audio: withAgc(constraints.audio) };
		}
		return getUserMedia.call(this, constraints);
	};

	const applyConstraints = MediaStreamTrack.prototype.applyConstraints;
	MediaStreamTrack.prototype.applyConstraints = function (constraints) {
		if (this.kind === 'audio') constraints = withAgc(constraints ?? {});
		return applyConstraints.call(this, constraints);
	};
})();
