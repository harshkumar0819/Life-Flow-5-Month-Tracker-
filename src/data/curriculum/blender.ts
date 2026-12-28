import { BlenderDailyDrill } from '../../types/journal';

interface BlenderStage {
  phase: string;
  startDay: number;
  endDay: number;
  resourceTitle: string;
  resourceUrl: string;
  tasks: { task: string; deliverable: string }[];
}

const BLENDER_STAGES: BlenderStage[] = [
  {
    phase: 'Stage 1 · Beginner Fundamentals',
    startDay: 1,
    endDay: 18,
    resourceTitle: 'Blender Official Fundamentals Manual',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/getting_started/index.html',
    tasks: [
      { task: 'Install Blender 4.x, customize navigation, and practice orbit/pan/zoom + G/R/S transforms.', deliverable: 'Saved `day01_basics.blend` with arranged primitives.' },
      { task: 'Master snapping, origins, 3D cursor, and clean object naming in Outliner collections.', deliverable: 'Organized scene with zero unnamed `Cube.004` objects.' },
      { task: 'Enter Edit Mode: practice selecting vertices/edges/faces and moving loops cleanly.', deliverable: 'Simple sculpted blockout cup.' },
      { task: 'Practice Extrude (E), Inset (I), Bevel (Ctrl+B), and Loop Cut (Ctrl+R) on a desk mug.', deliverable: 'Clean low-poly mug silhouette.' },
      { task: 'Build a stacked notebook & pencil prop using bevels and proportional editing.', deliverable: 'Notebook + pencil `.blend`.' },
      { task: 'Apply Mirror & Array modifiers to model a neat minimalist bookshelf.', deliverable: 'Bookshelf asset using non-destructive modifiers.' },
      { task: 'Practice Solidify & Subdivision Surface modifiers with supporting edge loops.', deliverable: 'Smooth ceramic bowl with clean shading.' },
      { task: 'Inspect Shade Smooth vs Shade Auto Smooth / Flat and fix stretched shading artifacts.', deliverable: 'Artifact-free smoothed desk lamp shade.' },
      { task: 'Model a simple desk lamp base, articulated arm, and shade using real-world dimensions.', deliverable: 'Complete hero desk lamp prop.' },
      { task: 'Create a potted desk plant (low-poly leaves using curves/planes + ceramic pot).', deliverable: 'Cozy plant prop.' },
    ],
  },
  {
    phase: 'Stage 2 · Modelling a Cozy Scene',
    startDay: 19,
    endDay: 40,
    resourceTitle: 'Blender Modelling Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/modeling/index.html',
    tasks: [
      { task: 'Block out a cozy study corner room (desk, floor, back wall, window frame) to real scale.', deliverable: 'Room blockout matching camera frame.' },
      { task: 'Model a wooden study chair with clean beveled joints and proper proportions.', deliverable: 'Chair asset placed naturally.' },
      { task: 'Build a laptop or monitor prop + keyboard grid using Array modifier.', deliverable: 'Workspace tech prop.' },
      { task: 'Add secondary storytelling props (coffee mug, coaster, sticky notes, framed print).', deliverable: 'Story-rich desk silhouette.' },
      { task: 'Check topology, remove duplicate vertices (`Merge by Distance`), recalculate normals (`Shift+N`).', deliverable: 'Clean manifold meshes.' },
      { task: 'Set a rough camera composition and check rule-of-thirds balance from camera view (`Numpad 0`).', deliverable: 'Clay greybox screenshot saved.' },
      { task: 'Organize scene into `Architecture`, `Furniture`, `HeroProps`, `SmallProps`, `Cameras`, `Lights`.', deliverable: 'Studio-clean Outliner.' },
    ],
  },
  {
    phase: 'Stage 3 · Materials, UVs & Textures',
    startDay: 41,
    endDay: 62,
    resourceTitle: 'Blender Shader Nodes & UV Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/render/shader_nodes/index.html',
    tasks: [
      { task: 'Learn Principled BSDF: Base Color, Roughness, Metallic, Coat, and subtle IOR.', deliverable: 'Test material ball sheet.' },
      { task: 'Build a warm procedural wood shader (Noise + Wave + ColorRamp + subtle Bump).', deliverable: 'Wood grain desk surface.' },
      { task: 'Create matte cream paper, linen fabric, and sage painted ceramic shaders.', deliverable: '3 cozy custom shaders in asset library.' },
      { task: 'Create brushed brass/dark steel shaders for the desk lamp with micro roughness variation.', deliverable: 'Realistic metallic lamp.' },
      { task: 'Practice marking seams and UV unwrapping a book cover cleanly without stretching.', deliverable: 'Clean UV checker screenshot.' },
      { task: 'Texture a framed wall poster or notebook cover using a simple image texture node.', deliverable: 'Custom cover artwork rendered.' },
      { task: 'Balance scene color palette (warm cream, sage green, soft walnut, matte brass — 60/30/10 rule).', deliverable: 'Material look-dev test frame.' },
    ],
  },
  {
    phase: 'Stage 4 · Lighting & Look Development',
    startDay: 63,
    endDay: 80,
    resourceTitle: 'Blender Lighting & Cycles Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/render/lights/index.html',
    tasks: [
      { task: 'Practice classic three-point lighting (key, fill, rim) on your hero mug/lamp.', deliverable: 'Clean 3-point study render.' },
      { task: 'Create golden-hour morning sunlight streaming through the window using Sun + Portal/Area.', deliverable: 'Morning mood test render.' },
      { task: 'Create a calm evening mood lit primarily by the practical warm desk lamp.', deliverable: 'Evening mood test render.' },
      { task: 'Add subtle HDRI background lighting (e.g. Poly Haven free HDRIs) dialed low for soft bounce.', deliverable: 'Balanced ambient light.' },
      { task: 'Tune Cycles denoising, max samples, AgX Color Management, and contrast look.', deliverable: 'Noise-free look-dev PNG.' },
      { task: 'Save side-by-side comparison of morning vs evening lighting for portfolio progress.', deliverable: '2 finalized lighting renders.' },
    ],
  },
  {
    phase: 'Stage 5 · Camera Movement & Cinematography',
    startDay: 81,
    endDay: 94,
    resourceTitle: 'Blender Camera & Depth of Field Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/render/cameras.html',
    tasks: [
      { task: 'Compare 24mm (wide), 35mm (story), and 50–85mm (intimate) lenses on your study scene.', deliverable: 'Focal length comparison note.' },
      { task: 'Enable gentle Depth of Field focused on the notebook/lamp hero prop.', deliverable: 'Cinematic shallow-DOF frame.' },
      { task: 'Set up an Empty focus/track target using a `Track To` camera constraint.', deliverable: 'Smooth tracked camera rig.' },
      { task: 'Animate a calm 4-second slow dolly-in shot revealing the desk.', deliverable: 'Playblast `.mp4` test.' },
      { task: 'Sketch a simple 4-shot storyboard (15–20 seconds total) for your original animated short.', deliverable: 'Shot list with timings & mood.' },
    ],
  },
  {
    phase: 'Stage 6 · Rigging & Character Setup',
    startDay: 95,
    endDay: 108,
    resourceTitle: 'Blender Armatures & Rigging Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/animation/armatures/index.html',
    tasks: [
      { task: 'Build a simple stylized character OR articulated lamp/bot mascot ready to animate.', deliverable: 'Character/mascot mesh.' },
      { task: 'Add an Armature skeleton with clean bone naming (`.L`/`.R`) and correct parent hierarchy.', deliverable: 'Working armature.' },
      { task: 'Set up basic Inverse Kinematics (IK) constraint on limb or lamp arm for easy posing.', deliverable: 'Working IK pose test saved with smooth limb or arm bending.' },
      { task: 'Parent mesh with Automatic Weights and clean up messy deformation via Weight Paint.', deliverable: 'Smooth bend test.' },
      { task: 'Create 5 expressive key poses (idle, curious tilt, surprised hop, focused lean, wave/bow).', deliverable: 'Pose library screenshots.' },
    ],
  },
  {
    phase: 'Stage 7 · Character Animation Principles',
    startDay: 109,
    endDay: 122,
    resourceTitle: 'Blender Graph Editor & Animation Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/editors/graph_editor/index.html',
    tasks: [
      { task: 'Block Shot 1 key poses on stepped/constant interpolation focusing purely on silhouette & timing.', deliverable: 'Stepped blocking pass.' },
      { task: 'Add anticipation & squash-and-stretch beats before the character/lamp moves.', deliverable: 'Readable playful motion.' },
      { task: 'Switch to Bezier curves and refine ease-in/ease-out arcs in the Graph Editor.', deliverable: 'Smooth spline pass.' },
      { task: 'Add subtle secondary motion (overlapping lamp cord, bobbing leaf, blinking LED/head nod).', deliverable: 'Alive-feeling playblast.' },
      { task: 'Block & polish Shots 2, 3, and 4 using the camera sequencer/timeline markers.', deliverable: 'Full rough-cut animated short.' },
    ],
  },
  {
    phase: 'Stage 8 · Rendering, Compositing & Final Short',
    startDay: 123,
    endDay: 132,
    resourceTitle: 'Blender Compositing & Video Output Docs',
    resourceUrl: 'https://docs.blender.org/manual/en/latest/compositing/index.html',
    tasks: [
      { task: 'Check every frame for clipping, camera jumps, lighting flicker, or floating shadows.', deliverable: 'Pre-render QA checklist clear.' },
      { task: 'Render image sequence (PNG) for final shots so crashes never ruin hours of rendering!', deliverable: 'Shot 1–2 PNG frames.' },
      { task: 'Finish rendering remaining shots overnight/batch and verify frame counts.', deliverable: 'Complete PNG sequences.' },
      { task: 'Add subtle Compositor Glare (Fog Glow), gentle vignette, and warm AgX grade.', deliverable: 'Polished final grade.' },
      { task: 'Assemble shots in Video Sequence Editor (VSE) with royalty-free ambient sound/music.', deliverable: 'Final `.mp4` short exported.' },
      { task: 'Export a crisp hero thumbnail frame and publish your original 15–25s animated short!', deliverable: 'Portfolio-ready final short live.' },
    ],
  },
];

export function getBlenderDailyDrill(dayNumber: number): BlenderDailyDrill {
  const stage =
    BLENDER_STAGES.find((s) => dayNumber >= s.startDay && dayNumber <= s.endDay) ??
    BLENDER_STAGES[BLENDER_STAGES.length - 1];
  const offset = dayNumber - stage.startDay;
  const entry = stage.tasks[offset % stage.tasks.length];
  return {
    phase: stage.phase,
    task: entry.task,
    deliverable: entry.deliverable,
    resourceTitle: stage.resourceTitle,
    resourceUrl: stage.resourceUrl,
  };
}
