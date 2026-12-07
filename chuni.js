"use strict";

const config = {
    net: "https://chunithm-net-eng.com/",

    pages: {
        home: {
            main: "mobile/home/",
            data: "playerData/",
            best: "ratingDetailBest/",
            recent: "ratingDetailRecent/"
        }
    }
}

document.getElementById("fetch-score").addEventListener("click", async function () {
    const parser = new DOMParser();
    const name = await getPlayerName(parser);
    out("name", name)

    const best = await getScores(config.net + config.pages.home.main + config.pages.home.data + config.pages.home.best, parser);
    const recent = await getScores(config.net + config.pages.home.main + config.pages.home.data + config.pages.home.recent, parser);

    const bestHtml = best.map((item, index) => `#${index + 1}: ${item.title} \nDifficulty: ${getDifficulty(item.diff)} \nScore: ${item.scoreRaw}`).join('\n\n');
    const recentHtml = recent.map((item, index) => `#${index + 1}: ${item.title} \nDifficulty: ${getDifficulty(item.diff)} \nScore: ${item.scoreRaw}`).join('\n\n');
    
    out("best", "Best 30: \n" + bestHtml)
    out("recent", "Recent 20: \n" + recentHtml)
});

async function getPlayerName(parser) {
    const response = await fetch(config.net + config.pages.home.main);
    const text = await response.text();
    const doc = parser.parseFromString(text, "text/html");

    return doc.querySelectorAll(".player_name_in")[0]?.textContent ?? "Not Found";
}

async function getScores(url, parser) {
    const response = await fetch(url);
    const text = await response.text();
    const doc = parser.parseFromString(text, "text/html");
    const elements = [...doc.querySelectorAll(".w388.musiclist_box")];
    const scores = elements.map(e => {
        const title = e.querySelector(".music_title")?.textContent?.trim() ?? "Unknown Music";
        const diff = e.querySelector('input[name="diff"]')?.value;
        const scoreRaw = e.querySelector(".text_b")?.textContent.trim() ?? "Unknown Score";
        return {title, diff, scoreRaw};
    });
    return scores;
}

function out(id, msg) {
    document.getElementById(id).textContent = msg;
}

function getDifficulty(diff) {
    const difficulties = {
        0: "Basic",
        1: "Advanced",
        2: "Expert",
        3: "Master",
        4: "Ultima",
        5: "World's End"
    };

    return difficulties[diff] ?? "Unknown";
}