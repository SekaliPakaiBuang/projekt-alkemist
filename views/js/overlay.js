import { engine, easings, createTimeline } from 'animejs';

engine.pauseOnDocumentHidden = false;

const container = document.querySelector('#container');

const clockTime = document.querySelector('#clock--time');
const clockTz = document.querySelector('#clock--tz');
const calendarDate = document.querySelector('#calendar--date');
const calendarDay = document.querySelector('#calendar--day');

const subscriberCount = document.querySelector('#counter--subscribers');
const viewCount = document.querySelector('#counter--views');
const likeCount = document.querySelector('#counter--likes');

let isFlipped = false;

function flip() {
	let tl = createTimeline({
		playbackEase: easings.eases.inOutCirc,
	});

	tl.add(container, {
		rotateX: '-=180deg',

		duration: 1000,
		ease: easings.eases.linear,
	});

	tl.add(container, {
		translateZ: [0, -90, 0],

		duration: 1000,
		ease: easings.eases.linear,
	}, '<<');

	tl.call(() => {
		isFlipped = !isFlipped;
		if (!isFlipped) {
			youtubeData();
		}
	}, '<');
}

function clock() {
	const now = Temporal.Now.zonedDateTimeISO();
	clockTime.textContent = now.toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
	clockTz.textContent = `UTC${now.offset}`;

	calendarDate.textContent = now.toLocaleString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
	calendarDay.textContent = now.toLocaleString('en-GB', { weekday: 'long' });
}

async function youtubeData() {
	try {
		const request = await fetch('/api/youtube');
		const data = await request.json();

		if (!request.ok) {
			throw new Error(request.statusText);
		}

		const { subscribers, views, likes } = data;

		subscriberCount.textContent = formatNumber(subscribers);
		viewCount.textContent = views;
		likeCount.textContent = likes;
	}
	catch (error) {
		console.error(error);
	}
}

function formatNumber(number) {
	return new Intl.NumberFormat('en', {
		notation: 'compact',
		maximumSignificantDigits: 3
	}).format(number);
}

clock();
youtubeData();

setInterval(clock, 1000);
setInterval(flip, 10000);