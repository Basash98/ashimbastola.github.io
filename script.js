// little extras for my page. the site still works if JS is turned off.

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// helper to make an element
function make(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
}

// ---- boot screen (only once per visit) ----
let booted = false;
try { booted = sessionStorage.getItem("booted"); } catch (e) {}

if (!booted && !calm) {
    const boot = make("div", "boot");
    document.body.append(boot);

    const lines = ["ASHIM-BIOS v1.0", "Checking memory... OK", "Loading projects... OK", "Starting desktop...", "(click or press a key to skip)"];
    let i = 0;
    const typer = setInterval(() => {
        if (i < lines.length) boot.textContent += lines[i++] + "\n";
        else closeBoot();
    }, 350);

    function closeBoot() {
        clearInterval(typer);
        boot.remove();
        document.removeEventListener("keydown", closeBoot);
        try { sessionStorage.setItem("booted", "yes"); } catch (e) {}
    }

    boot.addEventListener("click", closeBoot);
    document.addEventListener("keydown", closeBoot);
}

// ---- minimize buttons on the windows ----
document.querySelectorAll(".window").forEach(win => {
    const button = make("button", "min-button", "_");
    button.setAttribute("aria-label", "Minimize or restore window");
    button.addEventListener("click", () => win.classList.toggle("minimized"));
    win.querySelector(".title-bar span").replaceWith(button);
});

// open a window again if you jump to it from a link
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", () => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target) target.classList.remove("minimized");
    });
});

// ---- click a screenshot to see it bigger ----
const viewer = make("dialog", "viewer");
const bigImage = make("img", "");
const closeButton = make("button", "button", "Close");
viewer.append(bigImage, closeButton);
document.body.append(viewer);
viewer.addEventListener("click", () => viewer.close());

document.querySelectorAll("img.screenshot").forEach(img => {
    img.tabIndex = 0;
    function open() {
        bigImage.src = img.src;
        bigImage.alt = img.alt;
        viewer.showModal();
    }
    img.addEventListener("click", open);
    img.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
});

// ---- terminal theme switch and clock in the taskbar ----
const taskbar = document.querySelector(".taskbar");
const themeButton = make("button", "button", "Terminal mode");
const clock = make("span", "clock");
taskbar.append(themeButton, clock);

function setTerminal(on) {
    document.body.classList.toggle("terminal", on);
    themeButton.textContent = on ? "Desktop mode" : "Terminal mode";
    try { localStorage.setItem("terminal", on ? "yes" : "no"); } catch (e) {}
}
themeButton.addEventListener("click", () => setTerminal(!document.body.classList.contains("terminal")));
try { if (localStorage.getItem("terminal") === "yes") setTerminal(true); } catch (e) {}

function tick() {
    clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
tick();
setInterval(tick, 1000);

// ---- sparkle trail behind the mouse ----
if (!calm && window.matchMedia("(pointer: fine)").matches) {
    let last = 0;
    document.addEventListener("mousemove", e => {
        if (Date.now() - last < 60) return;
        last = Date.now();
        const star = make("span", "sparkle", "✦");
        star.style.left = e.clientX + "px";
        star.style.top = e.clientY + "px";
        document.body.append(star);
        setTimeout(() => star.remove(), 600);
    });
}
