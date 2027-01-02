const options = {
	root: null,
	rootMargin: '200px',
	threshold: 0
};

export const lazyLoad = (image, src) => {
	let currentSrc = src || image.getAttribute('data-placeholder');
	let observer;

	const loaded = () => {
		image.style.opacity = '1';
	};

	const load = () => {
		if (!currentSrc) return;
		// Attach the listener before setting src, and handle the cached case,
		// otherwise fast/local loads can finish before we start listening
		// and the icon stays invisible (name only).
		image.removeEventListener('load', loaded);
		image.addEventListener('load', loaded);
		if (image.src !== currentSrc) image.src = currentSrc;
		if (image.complete && image.naturalWidth > 0) loaded();
	};

	const observe = () => {
		observer?.disconnect();
		observer = new IntersectionObserver((entries) => {
			if (entries[0].isIntersecting) {
				load();
				observer.disconnect();
			}
		}, options);
		observer.observe(image);
	};

	image.style.opacity = '0';
	observe();

	return {
		// Assets resolve asynchronously; if src arrives/changes after mount,
		// load it instead of staying blank until re-entering the page.
		update(newSrc) {
			const next = newSrc || image.getAttribute('data-placeholder');
			if (next && next !== currentSrc) {
				currentSrc = next;
				image.style.opacity = '0';
				observe();
			}
		},
		destroy() {
			observer?.disconnect();
			image.removeEventListener('load', loaded);
		}
	};
};
