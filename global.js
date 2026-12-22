function $$(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
}

// let navLinks = $$("nav a");

// let currentLink = navLinks.find(
//   (a) => a.host === location.host && a.pathname === location.pathname,
// );

// currentLink?.classList.add('current');

let pages = [
    { url: '', title: 'Home' },
    { url: 'projects/', title: 'Projects' },
    { url: 'resume/', title: 'Resume' },
    { url: 'contact/', title: 'Contact' },
    { url: 'https://github.com/silasjude', title: 'GitHub' },
    { url: 'https://www.linkedin.com/in/silasjude', title: 'LinkedIn' },
];

const BASE_PATH = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ? "/"            // Local server
    : "/portfolio/"; // GitHub Pages repo name

let nav = document.createElement('nav');
document.body.prepend(nav);

for (let p of pages) {
    let url = p.url;
    let title = p.title;

    url = !url.startsWith('http') ? BASE_PATH + url : url;

    // Create link and add it to nav
    let a = document.createElement('a');
    a.href = url;
    a.textContent = title;
    nav.append(a);

    a.classList.toggle(
        'current',
        a.host === location.host && a.pathname === location.pathname,
    );

    if (a.host !== location.host) {
        a.target = '_blank';
    }
}

document.body.insertAdjacentHTML(
    'afterbegin',
    `
    <label class="color-scheme">
        Theme:
        <select>
            <option value="light dark">Automatic</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
        </select>
    </label>`,
);

let select = document.querySelector('.color-scheme select');

function setColorScheme(colorScheme) {
    document.documentElement.style.setProperty('color-scheme', colorScheme);
    select.value = colorScheme;
}

if ('colorScheme' in localStorage) {
    setColorScheme(localStorage.colorScheme);
}

select.addEventListener('input', function (event) {
    console.log('color scheme changed to', event.target.value);
    setColorScheme(event.target.value);
    localStorage.colorScheme = event.target.value;
});

let form = document.querySelector('form');

form?.addEventListener('submit', function (event) {
    event.preventDefault();

    let data = new FormData(form);
    let params = [];

    for (let [name, value] of data) {
        params.push(name + '=' + encodeURIComponent(value));
    }

    let url = form.action + '?' + params.join('&');
    location.href = url;
});

export async function fetchJSON(url) {
    try {
        // Fetch the JSON file from the given URL
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch projects: ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching or parsing JSON data:', error);
    }
}

export function renderProjects(project, containerElement, headingLevel = 'h2') {
    // Make sure the container exists before rendering
    if (!containerElement) {
        console.error('renderProjects: containerElement not found');
        return;
    }

    // Only allow valid heading tags, otherwise fall back to h2
    if (!/^h[1-6]$/.test(headingLevel)) {
        console.warn(`Invalid heading level "${headingLevel}", using h2 instead`);
        headingLevel = 'h2';
    }

    containerElement.innerHTML = '';

    // Accept either a single project or an array of projects
    const projects = Array.isArray(project) ? project : [project];

    for (let p of projects) {
        // Local image paths are relative to the site root, so they work from any page
        const imageSrc = p.image.startsWith('http') ? p.image : BASE_PATH + p.image;

        const article = document.createElement('article');
        article.innerHTML = `
            <${headingLevel}>${p.title}</${headingLevel}>
            <img src="${imageSrc}" alt="${p.title}">
            <time class="project-year">${p.year}</time>
            <p>${p.description}</p>
        `;
        containerElement.appendChild(article);
    }
}

export async function fetchGitHubData(username) {
    return fetchJSON(`https://api.github.com/users/${username}`);
}