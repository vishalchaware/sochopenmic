// Upcoming events for sochopenmic.com //
//
// Events are read from events.txt in the site root (see that file for the
// format). Past events are hidden automatically; with none left, the page
// shows a "no upcoming events" message.

(function () {
    "use strict";

    var EVENTS_FILE = "events.txt";
    var MONTHS = [
        "January", "February", "March", "April", "May", "June", "July",
        "August", "September", "October", "November", "December"
    ];
    var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var MIC_ICON =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v4" /><path d="M8 22h8" /></svg>';

    var root = document.getElementById("events-root");

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // Only web links and paths within the site.
    function safeUrl(url) {
        return /^(https?:\/\/|\/|[\w.-]+(\/|$|\.))/i.test(url) &&
            !/^\s*javascript:/i.test(url)
            ? url
            : "";
    }

    // Events are blocks of "Key: value" lines separated by blank lines.
    // A line without a key continues the previous value (for long Details).
    function parseEvents(text) {
        var events = [];
        var current = null;
        var lastKey = null;

        text.replace(/^﻿/, "").split(/\r?\n/).forEach(function (raw) {
            var line = raw.trim();
            if (line.charAt(0) === "#") {
                return;
            }
            if (!line) {
                current = null;
                return;
            }
            var match = line.match(/^([A-Za-z]+)\s*:\s*(.*)$/);
            if (!current) {
                current = {};
                events.push(current);
            }
            if (match && !/^https?$/i.test(match[1])) {
                lastKey = match[1].toLowerCase();
                current[lastKey] = match[2].trim();
            } else if (lastKey) {
                current[lastKey] = (current[lastKey] + " " + line).trim();
            }
        });

        return events.filter(function (ev) {
            return ev.title && /^\d{4}-\d{2}-\d{2}$/.test(ev.date || "");
        });
    }

    function todayIso() {
        var d = new Date();
        return d.getFullYear() + "-" +
            ("0" + (d.getMonth() + 1)).slice(-2) + "-" +
            ("0" + d.getDate()).slice(-2);
    }

    function dateParts(iso) {
        var p = iso.split("-").map(Number);
        var d = new Date(p[0], p[1] - 1, p[2]);
        return {
            day: p[2],
            month: MONTHS[p[1] - 1],
            year: p[0],
            weekday: DAYS[d.getDay()]
        };
    }

    function detailRow(label, html) {
        return '<li><span class="event-label">' + label + "</span>" +
            "<span>" + html + "</span></li>";
    }

    function renderEvent(ev, index) {
        var d = dateParts(ev.date);
        var rows = [];
        var map = safeUrl(ev.map || "");
        var register = safeUrl(ev.register || "");
        var image = safeUrl(ev.image || "");

        rows.push(detailRow("When",
            '<time datetime="' + escapeHtml(ev.date) + '">' +
            d.weekday + ", " + d.day + " " + d.month + " " + d.year + "</time>" +
            (ev.time ? " &middot; " + escapeHtml(ev.time) : "")));
        if (ev.venue) {
            rows.push(detailRow("Where", escapeHtml(ev.venue) +
                (map ? ' <a href="' + escapeHtml(map) +
                    '" target="_blank" rel="noopener noreferrer">Map &rarr;</a>' : "")));
        }
        if (ev.entry) {
            rows.push(detailRow("Entry", escapeHtml(ev.entry)));
        }

        return (
            '<article class="event-card">' +
            (image
                ? '<img class="event-image" src="' + escapeHtml(image) +
                  '" alt="' + escapeHtml(ev.title) + '" loading="lazy" />'
                : "") +
            '<div class="event-card-body">' +
            '<div class="event-date" aria-hidden="true">' +
            '<span class="event-date-month">' + d.month.slice(0, 3) + "</span>" +
            '<span class="event-date-day">' + d.day + "</span>" +
            "</div>" +
            '<div class="event-info">' +
            (index === 0
                ? '<span class="next-up"><span class="eq" aria-hidden="true">' +
                  "<i></i><i></i><i></i><i></i></span>Next on stage</span>"
                : "") +
            "<h2>" + escapeHtml(ev.title) + "</h2>" +
            '<ul class="event-details">' + rows.join("") + "</ul>" +
            (ev.details ? '<p class="event-text">' + escapeHtml(ev.details) + "</p>" : "") +
            (register
                ? '<a class="event-register" href="' + escapeHtml(register) +
                  '" target="_blank" rel="noopener noreferrer">Register &rarr;</a>'
                : "") +
            "</div></div></article>"
        );
    }

    function showEmpty() {
        root.innerHTML =
            '<div class="events-empty">' +
            '<span class="mic-badge">' + MIC_ICON + "</span>" +
            "<h2>No upcoming events right now</h2>" +
            "<p>We're planning the next open mic. Follow us on " +
            '<a href="https://www.instagram.com/sochopenmic/" target="_blank" rel="noopener noreferrer">Instagram</a> ' +
            "to hear first, or read about our past events on the " +
            '<a href="blog.html">blog</a>.</p>' +
            "</div>";
    }

    function showError() {
        var local = location.protocol === "file:";
        root.innerHTML = '<p class="blog-status">' +
            (local
                ? "Events can't load from a file opened directly. Run <code>python3 -m http.server 8000</code> in the site folder and open http://localhost:8000/events.html."
                : "Sorry, the events couldn't be loaded. Please try again later.") +
            "</p>";
    }

    fetch(EVENTS_FILE, { cache: "no-cache" })
        .then(function (res) {
            if (!res.ok) {
                throw new Error(EVENTS_FILE + " returned " + res.status);
            }
            return res.text();
        })
        .then(function (text) {
            var today = todayIso();
            var events = parseEvents(text)
                .filter(function (ev) {
                    return ev.date >= today;
                })
                .sort(function (a, b) {
                    return a.date.localeCompare(b.date);
                });

            if (!events.length) {
                showEmpty();
                return;
            }
            root.innerHTML = events.map(renderEvent).join("");
        })
        .catch(showError);
})();
