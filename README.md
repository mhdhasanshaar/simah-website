![SIMAH — The Creative Universe | سِمة](docs/simah.png)

# SIMAH — The Creative Universe

<div dir="rtl">

## سِمة | أربعة عوالم في مدار واحد

يجمع موقع سِمة بين التسويق والإنتاج والتدريب والبودكاست في تجربة تفاعلية باللغة العربية. يستطيع الزائر استكشاف الأقسام من خلال شعاراتها ثلاثية الأبعاد، وتصفّح نماذج الأعمال، والتواصل مع الفريق المناسب.

- **وكالة سِمة** تطوّر هويات العلامات وتخطّط للحملات وتصنع المحتوى.
- **استوديو سِمة** يقدّم التصوير الفوتوغرافي وإنتاج الفيديو وتغطية الفعاليات.
- **مركز سِمة للتدريب** يقدّم ورشاً عملية في التصوير والصوت وصناعة المحتوى.
- **سِمة بودكاست** يفتح حوارات مع ضيوف من مجالات مختلفة.

للتشغيل محلياً، استخدم الإصدار ٢٢٫١٢ أو أحدث من Node.js مع Bun. نفّذ الأوامر أدناه من مجلد المشروع، ثم افتح الرابط الذي يظهر في الطرفية. لا تحتاج إلى مفتاح Gemini لتشغيل الموقع.

</div>

## Explore Simah

Simah’s Arabic website brings four teams together in a 3D scene. Visitors can select a logo to explore a team’s work, browse the portfolio and get in touch.

| Division | What it offers |
| --- | --- |
| Simah Agency | Brand identity, campaigns and content strategy |
| Simah Studio | Photography, video production and event coverage |
| Simah Training Center | Practical workshops in photography, audio and content creation |
| Simah Podcast | Conversations with guests across disciplines |

## Local development

Use Node.js 22.12+ and Bun. From the repository root, install the locked dependencies and start Vite.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [localhost:3000](http://localhost:3000) or the address printed by Vite. No Gemini API key is required. For a production build, you can set `VITE_SITE_URL` to the public site URL for canonical links. Keep secrets out of client-side variables and Git.

## Checks and production preview

```sh
bun run lint
node --import tsx --test "src/**/*.test.ts"
bun run build
bun run preview
```

The lint script checks TypeScript types. Vite writes the production site to `dist/`. Check the Arabic layout on desktop and mobile, including navigation, scrolling and reduced motion.

## Project map

| Path | Purpose |
| --- | --- |
| [src/components](src/components) | React views and interactive controls |
| [src/config](src/config) | Arabic copy, navigation, services and portfolio data |
| [src/three](src/three) | Three.js scenes, materials and camera movement |
| [src/hooks](src/hooks) | GSAP scroll choreography and UI behavior |
| [src/styles](src/styles) | Responsive styles alongside Tailwind CSS |
| [public](public) | Static images and media |

## Contributing

Fetch the latest changes before editing. Use a separate branch for substantial changes, preserve other contributors’ work and run the checks above before pushing. Follow the [frontend conventions](SHARED_STANDARDS.md).

The [GitHub Pages workflow](.github/workflows/deploy.yml) builds with the `/simah-website/` base path on pushes to `main` or manual runs.
