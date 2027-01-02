import { getMemberItem } from './itemdrop-base';

// Roll-call: no repeats within a round; a new round starts when everyone
// has been picked. Randomness uses crypto.getRandomValues with rejection
// sampling (gacha banners keep Math.random; the two are separate).
let pool = [];
let poolKey = '';

const secureIndex = (n) => {
	const limit = Math.floor(0xffffffff / n) * n;
	const buf = new Uint32Array(1);
	do {
		crypto.getRandomValues(buf);
	} while (buf[0] >= limit);
	return buf[0] % n;
};

const memberWish = {
	init({ stdver, version, phase }) {
		this._stdver = stdver;
		this._version = version;
		this._phase = phase;
		return this;
	},

	get(rarity) {
		const dropList = getMemberItem();
		const key = dropList.map((m) => m.name).join('|');
		if (key !== poolKey || pool.length === 0) {
			poolKey = key;
			pool = [...dropList];
		}
		const idx = secureIndex(pool.length);
		return pool.splice(idx, 1)[0];
	}
};

export default memberWish;
