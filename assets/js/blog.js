// Blog for sochopenmic.com //
//
// Posts are plain text files in blog/posts/, listed by name in blog/posts.txt.
// blog.html shows the list of posts; blog.html?post=<name> shows one post.
// See blog/posts.txt for how to write a post.

(function () {
    "use strict";

    var POSTS_DIR = "blog/posts/";
    var INDEX_FILE = "blog/posts.txt";
    var MONTHS = [
        "January", "February", "March", "April", "May", "June", "July",
        "August", "September", "October", "November", "December"
    ];

    var root = document.getElementById("blog-root");
    var hero = document.getElementById("blog-hero");

    /* ----- Loading files ----- */

    function fetchText(url) {
        return fetch(url, { cache: "no-cache" }).then(function (res) {
            if (!res.ok) {
                throw new Error(url + " returned " + res.status);
            }
            return res.text();
        });
    }

    // blog/posts.txt: one post name per line; blank lines and # comments ignored.
    function loadPostNames() {
        return fetchText(INDEX_FILE).then(function (text) {
            return text
                .split(/\r?\n/)
                .map(function (line) {
                    return line.trim().replace(/\.txt$/, "");
                })
                .filter(function (line) {
                    return line && line.charAt(0) !== "#";
                });
        });
    }

    function loadPost(name) {
        return fetchText(POSTS_DIR + name + ".txt").then(function (text) {
            return parsePost(name, text);
        });
    }

    /* ----- Parsing a post file ----- */

    // A post starts with "Key: value" lines (Title, Date, Author, Summary),
    // then a blank line, then the body.
    function parsePost(name, text) {
        var lines = text.replace(/^﻿/, "").split(/\r?\n/);
        var meta = {};
        var i = 0;

        for (; i < lines.length; i++) {
            var match = lines[i].match(/^([A-Za-z]+)\s*:\s*(.*)$/);
            if (!match) {
                break;
            }
            meta[match[1].toLowerCase()] = match[2].trim();
        }

        var body = lines.slice(i).join("\n").trim();

        return {
            name: name,
            title: meta.title || name.replace(/-/g, " "),
            date: meta.date || "",
            author: meta.author || "",
            summary: meta.summary || firstParagraph(body),
            body: body
        };
    }

    function firstParagraph(body) {
        var para = body.split(/\n\s*\n/)[0] || "";
        para = para.replace(/[#>*_\[\]]|\(.*?\)/g, "").trim();
        return para.length > 180 ? para.slice(0, 177) + "..." : para;
    }

    /* ----- Formatting ----- */

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // "2026-12-06" -> "6 December 2026" (same style as the events on the home page)
    function formatDate(iso) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
        if (!m) {
            return iso;
        }
        return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1] + " " + m[1];
    }

    function safeUrl(url) {
        // Allow web links, email links and paths within the site only.
        return /^(https?:\/\/|mailto:|\/|[\w.-]+(\/|$|\.))/i.test(url) &&
            !/^\s*javascript:/i.test(url)
            ? url
            : "#";
    }

    // **bold**, *italic*, [link text](url) -- applied to already-escaped text.
    function inline(text) {
        return escapeHtml(text)
            .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
                var external = /^https?:\/\//i.test(url);
                return (
                    '<a href="' + safeUrl(url) + '"' +
                    (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
                    ">" + label + "</a>"
                );
            })
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\*(.+?)\*/g, "<em>$1</em>");
    }

    function allLinesMatch(lines, re) {
        return lines.every(function (line) {
            return re.test(line);
        });
    }

    // Turns the post body into HTML. Blocks are separated by blank lines.
    function renderBody(body) {
        return body
            .split(/\n\s*\n/)
            .map(function (block) {
                var lines = block.split("\n").map(function (l) {
                    return l.trim();
                });
                var first = lines[0];
                var img;

                if (/^### /.test(first) && lines.length === 1) {
                    return "<h3>" + inline(first.slice(4)) + "</h3>";
                }
                if (/^## /.test(first) && lines.length === 1) {
                    return "<h2>" + inline(first.slice(3)) + "</h2>";
                }
                if ((img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(first)) && lines.length === 1) {
                    return (
                        '<figure><img src="' + escapeHtml(safeUrl(img[2])) +
                        '" alt="' + escapeHtml(img[1]) + '" loading="lazy" />' +
                        (img[1] ? "<figcaption>" + escapeHtml(img[1]) + "</figcaption>" : "") +
                        "</figure>"
                    );
                }
                if (allLinesMatch(lines, /^[-*] /)) {
                    return "<ul>" + lines.map(function (l) {
                        return "<li>" + inline(l.slice(2)) + "</li>";
                    }).join("") + "</ul>";
                }
                if (allLinesMatch(lines, /^\d+\. /)) {
                    return "<ol>" + lines.map(function (l) {
                        return "<li>" + inline(l.replace(/^\d+\. /, "")) + "</li>";
                    }).join("") + "</ol>";
                }
                if (allLinesMatch(lines, /^>/)) {
                    return "<blockquote><p>" + lines.map(function (l) {
                        return inline(l.replace(/^>\s?/, ""));
                    }).join("<br />") + "</p></blockquote>";
                }
                return "<p>" + lines.map(inline).join("<br />") + "</p>";
            })
            .join("\n");
    }

    function metaLine(post) {
        var parts = [];
        if (post.date) {
            parts.push('<time datetime="' + escapeHtml(post.date) + '">' +
                escapeHtml(formatDate(post.date)) + "</time>");
        }
        if (post.author) {
            parts.push("by " + escapeHtml(post.author));
        }
        return parts.join(' <span class="dot">&middot;</span> ');
    }

    /* ----- Views ----- */

    function showMessage(text) {
        root.innerHTML = '<p class="blog-status">' + text + "</p>";
    }

    function showList() {
        loadPostNames()
            .then(function (names) {
                return Promise.all(names.map(function (name) {
                    // Skip a post whose file is missing instead of breaking the page.
                    return loadPost(name).catch(function () { return null; });
                }));
            })
            .then(function (posts) {
                posts = posts.filter(Boolean).sort(function (a, b) {
                    return b.date.localeCompare(a.date);
                });

                if (!posts.length) {
                    showMessage("No posts yet. Check back soon!");
                    return;
                }

                root.innerHTML = posts.map(function (post) {
                    var href = "blog.html?post=" + encodeURIComponent(post.name);
                    return (
                        '<article class="post-card">' +
                        '<p class="post-meta">' + metaLine(post) + "</p>" +
                        '<h2><a href="' + href + '">' + escapeHtml(post.title) + "</a></h2>" +
                        '<p class="post-summary">' + escapeHtml(post.summary) + "</p>" +
                        '<a class="read-more" href="' + href + '">Read more &rarr;</a>' +
                        "</article>"
                    );
                }).join("");
            })
            .catch(loadFailed);
    }

    function showPost(name) {
        hero.style.display = "none";

        loadPost(name)
            .then(function (post) {
                document.title = post.title + " | Soch Open Mic";
                root.innerHTML =
                    '<a class="back-link" href="blog.html">&larr; All posts</a>' +
                    '<article class="post-full">' +
                    "<header>" +
                    "<h1>" + escapeHtml(post.title) + "</h1>" +
                    '<p class="post-meta">' + metaLine(post) + "</p>" +
                    "</header>" +
                    '<div class="post-content">' + renderBody(post.body) + "</div>" +
                    "</article>" +
                    '<a class="back-link back-link-bottom" href="blog.html">&larr; All posts</a>';
            })
            .catch(function () {
                showMessage(
                    'Sorry, that post could not be found. <a href="blog.html">See all posts</a>.'
                );
            });
    }

    function loadFailed() {
        var local = location.protocol === "file:";
        showMessage(
            local
                ? "Posts can't load from a file opened directly. Run <code>python3 -m http.server 8000</code> in the site folder and open http://localhost:8000/blog.html."
                : "Sorry, the posts couldn't be loaded. Please try again later."
        );
    }

    /* ----- Start ----- */

    var postName = new URLSearchParams(location.search).get("post");

    // Post names may only use letters, numbers and dashes, e.g. "my-first-post".
    if (postName && /^[\w-]+$/.test(postName)) {
        showPost(postName);
    } else {
        showList();
    }
})();
