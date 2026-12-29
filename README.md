# Sergius Aiko's portfolio

<p align="center">
  <img src=".github/banner.svg" alt="My portfolio. Scroll into an old computer." width="100%">
</p>

<p align="center">
  <a href="https://sergiusaiko.vercel.app"><img src=".github/open.svg" alt="Open the website" height="42"></a>
  <a href="https://sergiusaiko.vercel.app/id"><img src=".github/indonesia.svg" alt="Versi Indonesia" height="42"></a>
</p>

My portfolio starts on a desk with an old computer. Scroll, and the camera goes through the screen, past my projects, and back out to the desk.

[![A cream-colored retro computer on a desk, with floppy disks named Truck ERP, Daftar Tonton, Music and About me](.github/preview.jpg)](https://sergiusaiko.vercel.app)

## What you can do

| Do this | What happens |
|---|---|
| **Scroll the story** | Go through 3D scenes about my projects and tools. |
| **Open the desktop** | AikoOS is a small desktop with windows for my projects, tools, and music. |
| **Read it the plain way** | [Every project](https://sergiusaiko.vercel.app/projects) also has a normal page. |
| **Switch language** | Everything is in English and Indonesian. |

## How it is made

<p>
  <img src=".github/tools/next-js.svg" alt="Next.js" height="36">
  <img src=".github/tools/react.svg" alt="React" height="36">
  <img src=".github/tools/typescript.svg" alt="TypeScript" height="36">
  <img src=".github/tools/three-js.svg" alt="Three.js" height="36">
  <img src=".github/tools/web-audio.svg" alt="Web Audio" height="36">
</p>

- The desk, the computer, and the scenes are drawn live with Three.js.
- The music is an eight-bar loop written in code. It only plays if you ask for it.
- If you turn animations off on your device, the website moves less.

## Run it

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/koko1514/portofolio-v1.git
cd portofolio-v1
npm install
npm run dev
```

Then open http://localhost:3000.

<details>
<summary><b>Where things are</b></summary>

| Folder or file | What is inside |
|---|---|
| `src/lib/data.ts` and `data.id.ts` | The text about my work, in English and Indonesian |
| `src/components/story` | The scrolling 3D story |
| `src/components/os` | AikoOS, the desktop |
| `src/components/project` | Parts of the project pages |

</details>

## Credits

The keyboard sound was recorded by [Foxfire-](https://freesound.org/people/Foxfire-/sounds/570754/) on Freesound (CC0). The tool logos come from [Simple Icons](https://simpleicons.org) (CC0).
