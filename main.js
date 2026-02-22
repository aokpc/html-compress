
const _fetch = window.fetch;
window.iscached = true;
window.fetch = (input, init) => {
    if (!(input instanceof Request)) {
        input = new Request(input, init);
    }
    if (input.url.startsWith(location.origin)) {
        return _fetch.call(window, resolveCachedURL(input.url));
    } else {
        return _fetch.call(window, input);
    }
}

/**
 * @param {string} _url 
 */
function resolveCachedURL(_url) {
    if (!_url.startsWith(location.origin)) {
        _url = new URL(_url, location.href).toString().replace(location.origin, "");
    }
    console.log(_url);
    _url = _url.replace(location.href.substring(0, location.href.lastIndexOf("/")), "");
    console.log(_url);
    const paths = _url.split("/")
    let currentDir = $$cached;
    for (const path of paths) {
        if (path === "") {
            continue;
        }
        currentDir = currentDir[path];
        if (typeof currentDir === "string") {
            break;
        } else if (typeof currentDir === "undefined") {
            currentDir = "data:text/plain,404";
            break;
        }
    }
    if (typeof currentDir === "object") {
        currentDir = currentDir["index.html"] || "data:text/plain,404";
    }
    return currentDir;
}

window.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img, script, link").forEach(element => {
        const urlAttr = element.hasAttribute("src") ? "src" : "href";
        const originalUrl = element.getAttribute(urlAttr);

        if (!originalUrl) {
            return;
        }

        try {
            const url = new URL(originalUrl, location.href);
            if (url.origin === location.origin) {
                element.setAttribute(urlAttr, resolveCachedURL(url.href));
            }
        } catch (e) {
            // 不正なURLの場合は何もしない
        }
    });
});

