const BASE = "http://23.225.162.18";

function execute(url) {
    if (url.includes("/search/") || url.includes("key="))
        return search(url);
    else if (url.match(/\/bqg\/\d+\/?$/))
        return chapters(url);
    else
        return content(url);
}

// ================= SEARCH =================
function search(url) {
    let keyword = url.split("key=")[1];
    let res = fetch(BASE + "/ar.php?keyWord=" + keyword).text();

    let books = [];
    let matches = res.match(/<a href="(\/bqg\/\d+\/)"[^>]*>(.*?)<\/a>/g);

    if (!matches) return Response.json([]);

    matches.forEach(item => {
        let link = item.match(/href="(.*?)"/)[1];
        let name = item.replace(/<[^>]+>/g, "");
        books.push({
            name: name,
            link: BASE + link
        });
    });

    return Response.json(books);
}


// ================= CHAPTER LIST =================
function chapters(url) {
    let html = fetch(url).text();

    let name = html.match(/<h1>(.*?)<\/h1>/)[1];
    let cover = html.match(/img alt=.*?src="(.*?)"/)[1];

    let list = [];
    let matches = html.match(/<li><a href="(\/bqg\/.*?html)">(.*?)<\/a><\/li>/g);

    matches.forEach(m => {
        let link = m.match(/href="(.*?)"/)[1];
        let title = m.match(/">(.*?)</)[1];
        list.push({
            name: title,
            url: BASE + link
        });
    });

    return Response.json({
        name: name,
        cover: cover,
        chapters: list
    });
}


// ================= CONTENT =================
function content(url) {
    let html = fetch(url).text();

    let title = html.match(/<h1>(.*?)<\/h1>/)[1];

    let body = html.match(/<div id="content">(.*?)<\/div>/s)[1];

    body = body
        .replace(/<br\s*\/?>/g,"\n")
        .replace(/<[^>]+>/g,"")
        .trim();

    return Response.json({
        title: title,
        content: body
    });
}
