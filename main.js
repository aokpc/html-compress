;
(function () {
    const isabout = location.origin === "null";
    const origin = new URL(new Request("./").url).origin;
    const href = new URL(new Request("./").url).toString();

    const _fetch = window.fetch;
    window.iscached = true;
    window.fetch = (input, init) => {
        if (!(input instanceof Request)) {
            input = new Request(input, init);
        }
        if (input.url.startsWith(origin)) {
            return _fetch.call(window, resolveCachedURL(input.url));
        } else {
            return _fetch.call(window, input);
        }
    }

    /**
     * @param {string} _url 
     */
    function resolveCachedURL(_url) {
        if (!_url.startsWith(origin)) {
            _url = new URL(_url, href).toString();
        }
        console.log(_url);
        _url = _url.replace(href.substring(0, href.lastIndexOf("/")), "");
        _url = _url.replace(origin, "");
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
                const url = new URL(originalUrl, origin);
                if (url.origin === origin) {
                    const newUrl = resolveCachedURL(url.href);
                    if (element.tagName === 'SCRIPT') {
                        const newScript = document.createElement('script');
                        // 元の要素から属性をコピー
                        for (const { name, value } of element.attributes) {
                            if (name !== 'src') {
                                newScript.setAttribute(name, value);
                            }
                        }
                        newScript.src = newUrl;
                        element.parentNode.replaceChild(newScript, element);
                    } else {
                        element.setAttribute(urlAttr, newUrl);
                    }
                }
            } catch (e) {
                // 不正なURLの場合は何もしない
            }
        });
    });

    document.querySelectorAll("img, script, link").forEach(element => {
        const urlAttr = element.hasAttribute("src") ? "src" : "href";
        const originalUrl = element.getAttribute(urlAttr);

        if (!originalUrl) {
            return;
        }

        try {
            const url = new URL(originalUrl, origin);
            if (url.origin === origin) {
                const newUrl = resolveCachedURL(url.href);
                if (element.tagName === 'SCRIPT') {
                    const newScript = document.createElement('script');
                    // 元の要素から属性をコピー
                    for (const { name, value } of element.attributes) {
                        if (name !== 'src') {
                            newScript.setAttribute(name, value);
                        }
                    }
                    newScript.src = newUrl;
                    element.parentNode.replaceChild(newScript, element);
                } else {
                    element.setAttribute(urlAttr, newUrl);
                }
            }
        } catch (e) {
            // 不正なURLの場合は何もしない
        }
    });

})();
