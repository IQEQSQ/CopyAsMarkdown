import { Plugin, fetchSyncPost, fetchPost, getFrontend } from "siyuan";

export default class CopyAsMarkdownPlugin extends Plugin {
    onLayoutReady() {
        this.eventBus.on("open-menu-doctree", ({ detail }) => {
            detail.menu.addItem({
                label: "CopyAsMarkdown",
                iconHTML: "🤮",
                click: async (element, event) => {
                    copyStdMD();
                },
            });
        });

        this.addTopBar({
            icon: `<svg><text x="50%" y="50%" text-anchor="middle" alignment-baseline="middle" font-size="10px">🤮</text></svg>`,
            title: "CopyAsMarkdown",
            callback: async () => {
                copyStdMD()
            }
        });
    }

    onunload() {
        console.log("Markdown复制插件已卸载");
    }
}

//获取当前文档id
function getDocId() {
    //运行环境检测
    const frontEnd = getFrontend();
    const isMobile = frontEnd === "mobile" || frontEnd === "browser-mobile";
    if (isMobile)
        return document.querySelector('#editor .protyle-content .protyle-background')?.getAttribute("data-node-id");
    else
        return document.querySelector('.layout__wnd--active .protyle.fn__flex-1:not(.fn__none) .protyle-background')?.getAttribute("data-node-id");
}

async function copyStdMD() {
    const docID = getDocId();
    if (docID) {
        const text = await copyStdMarkdown(docID);
        await navigator.clipboard.writeText(text);
        await pushMsg("copied markdown!");
    }else{
        await pushMsg("copied markdown failed! 未找到当前文档！！");
    }
}
async function copyStdMarkdown(id) {
    if (!id) return "";
    return call("/api/lute/copyStdMarkdown", { id });
}

async function call(url: string, reqData: any) {
    const method = "POST";
    const headers = { "Content-Type": "application/json" };
    try {
        const data = await fetch(url, {
            method,
            headers,
            body: JSON.stringify(reqData),
        });
        const json = await data.json();
        if (json?.code && json?.code != 0) {
            console.warn(`p5: ${json?.code} ${json?.msg} ${JSON.stringify(reqData)}`);
            return null;
        }
        if (json?.data === undefined)
            return data;
        return json.data;
    } catch (e) {
        console.warn(e, url, reqData);
    }
}

async function pushMsg(msg: string, timeoutMs = 7000) {
    const url = "/api/notification/pushMsg";
    msg += `<span style="display: none;">${new Date().getTime()}<span>`;
    const response = await fetchSyncPost(url, { msg, timeout: timeoutMs });
    if (response.code != 0) {
        throw Error(`${url}: code=${response.code}, msg=${response.msg}`);
    }
    return response.data;
}
