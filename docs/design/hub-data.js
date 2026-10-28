// Robotheca hub preview data (from robotheca.org, Oct 2026). Owner = GitHub owner of the source repo.
window.HUB = (function () {
  const GH = 'https://raw.githubusercontent.com/';
  const RATES = { date: '27 October 2026', source: 'ECB euro reference rates', USD: 1.115, GBP: 0.83658, CNY: 7.4343 };
  const SYM = { '$': 'USD', '£': 'GBP', '¥': 'CNY', '€': 'EUR' };
  const round = v => v < 100 ? Math.round(v) : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100;
  const convert = (label) => {
    if (!label) return null;
    const cur = SYM[label[0]]; if (!cur) return null;
    const nums = label.slice(1).split('–').map(s => Number(s.replace(/,/g, '')));
    if (nums.some(n => isNaN(n))) return null;
    if (cur === 'EUR') return { eur: Math.max(...nums), approx: '' };
    const e = nums.map(n => round(n / RATES[cur]));
    return { eur: Math.max(...e), approx: '≈ €' + e.map(v => v.toLocaleString('en-US')).join('–') };
  };
  const robots = [
    ['SO-101','Robot arm','Beginner',98,'€226',226,'TheRobotStudio/SO-ARM100/5f6d2b876a53a4872e405b991dd925556c9e38a4/media/SO101_Follower.webp','A 3D-printed arm built as a leader and follower pair, for teaching tasks by demonstration with LeRobot.',1,1],
    ['JPL Open Source Rover','Wheeled','Intermediate',100,'$1,421',1275,'nasa-jpl/open-source-rover/0bea824015778922d4d7e373fbf56a112efea46d/images/lit_up_shot.jpg','Six wheels, scaled down from the Mars rover design, built from off-the-shelf parts.',1,1],
    ['Koriobots','Other','Intermediate',98,'$972',872,'madelinegannon/koriobots/3cb1d7ebbd38546eddf231056d3d88b01f0b1c3b/assets/hardware/koriobots_cable_drum.jpg','Cable-driven robots that move objects through the air, made for art installations.',1,1],
    ['AlohaMini2','Home','Advanced',95,'$1,000',897,'liyiteng/AlohaMini/17c6a98d79881a45ab869c1f392ed89c0723a298/AlohaMini1/docs/media/alohamini_git.png','A dual-arm mobile robot with a motorized vertical lift, for embodied AI research.',1,1],
    ['LeKiwi','Wheeled','Intermediate',95,'€538',538,'SIGRobotics-UIUC/LeKiwi/efa608d7ee5a495a4803b1d28cd0c955b4f1e033/media/lekiwi_real.jpg','A mobile base that carries an SO-101 arm, a Raspberry Pi 5 and cameras.',1,1],
    ['Robotic Arm','Robot arm','Intermediate',94,'¥481',65,'michaelliao/robotic-arm/d6319f920ee8f5be3fa0c125329d30c9a4fd2c7c/video.jpg','An arm driven by an ESP32-C3 and a servo board, steered with a gamepad.',1,1],
    ['Koch v1.1','Robot arm','Beginner',91,'€673',673,'jess-moss/koch-v1-1/1a553e1fa7d5404b51bbd83b99b0f7eba54888e0/pictures/Follower_And_Leader_Arm.jpg','A leader and follower arm pair with Dynamixel servos, made for LeRobot.',1,1],
    ['PingTi Arm','Robot arm','Intermediate',89,'€218',218,'nomorewzx/PingTi-Arm/9108729b79bc3509642386bb42948859ef4cbaf5/media/pingti_arm_demo.jpg','A human-arm-scale arm based on the SO-100, with a 600 mm reach.',1,1],
    ['Sesame Robot','Quadruped','Beginner',88,'$50–60',54,'dorianborian/sesame-robot/d106cbc8e158c982f408db421134f23273c5f51f/docs/build-guide/assets/sesame-done.png','A small ESP32 quadruped with an OLED face that walks, waves and dances.',1,1],
    ['Agrofelis','Wheeled','Advanced',88,'€3,730',3730,'meltoner/agrofelis/3a2ec9030c06964b0a4308c4ab5100b7a98b7040/introduction/_figures/01_agrofelis-robot-in-the-field-vineyard.jpg','A four-wheel-drive farm vehicle that carries tools for orchards and vineyards.',1,1],
    ['Roboto Origin','Humanoid','Advanced',87,'¥49,713',6687,'Roboparty/roboto_origin/c71fd9287d28104dca111d7c25b908fa3f45f8e4/assets/1280X1280.JPEG','A fully open-source DIY humanoid robot built to walk and run.',1,0],
    ['AM-ARM200','Robot arm','Intermediate',86,'$380',341,'liyiteng/AM-ARM/5b03af1ef6c80595bd988e0137cf8e7c35811eb6/am-arm200/media/assembly/follower/30-follower-arm-complete.jpg','A fully 3D-printable 6+1 axis arm with a 1 kg payload, ready for LeRobot.',1,1],
    ['Hexapod','Other','Advanced',84,'€280',280,'ggldnl/Hexapod-Hardware/f8ee8084d48470283d5ca23394d5a4b9590ad9e8/media/images/preview.jpg','Six legs, 18 servos and a Raspberry Pi 5, all in 3D-printed parts.',1,1],
    ['SO-ARM 102','Robot arm','Intermediate',84,'$414',371,'roboninecom/SO-ARM-102/8922eafd5487b6e53454dd304132891dfb6f629c/assets/images/photos/so-arm-102-live.jpg','A leader and follower kit with five axes and a gripper, for imitation learning.',1,1],
    ['MARPY','Wheeled','Beginner',81,'$40–55',49,'LevinTamir/MARPY/79edbec15a9e35e40845a0a2c5e67aeef37e966d/docs/images/final_assembly1.jpeg','A 3D-printed two-wheel robot for learning ROS 2 on real hardware.',1,1],
    ['R.O.B.I.N. Ornithopter','Drone','Advanced',81,'£206',246,'Degas01/bio-inspired_ornithopter/5452951ff4bbd21ee3a1bd2b492d35c89593168d/robin_source/docs/figures/IMG_6206.jpg','A flapping-wing robot bird for quiet wildlife monitoring.',1,1],
    ['JAT Self-Driving Car','Self-driving 1:10','Intermediate',81,'$791',709,'Jayden-boop/WRO-2025/5f06ce544e3f53c2732a72621d463a6b3f765d2d/v-photos/Car_Front.jpg','A small racing car that drives laps and parks on its own with a camera and a lidar.',1,1],
    ['Quadruped Bai Servo v1','Quadruped','Intermediate',81,'',null,'psrobotics/quadruped_bai_servo/60c67f256e8d5fcfbbe39e168c901ea47757eb8b/pic/quad_servo.jpg','A 12-axis quadruped driven by hobby servos, with a trot gait firmware.',1,0],
    ['FORRC Robot Car','Wheeled','Beginner',79,'$37',34,'codingwithsomeguy/forrc/f4aa2e8ad31d0d14270686b386616e2948310b72/forrc-design.png','A 3D-printable remote-controlled car for learning how small cars are built.',1,0],
    ['LibreRover','Wheeled','Beginner',79,'€17–27',27,'buchbergerd/LibreRover/2534241a720f2aa172584e4ae4bcee7a56fee686/docs/images/rover_cad_render.PNG','A cheap educational robot for Arduino workshops, with expandable sensors.',1,0],
    ['Project Quiver','Drone','Advanced',79,'$6,590',5911,'Arrow-air/project-quiver/3ed4eb25c4fbef565b2f68804b499a328c56abe1/docs/images/quiver_wide-angle.jpg','A modular heavy-lift quadcopter with three hot-swappable attachment points.',1,0],
    ['ASTRA','Quadruped','Advanced',76,'€1,500',1500,'fedecomi04/opensource-spinal-quadruped/41dab01c906a14dd374a10fb7f234179b8c7736c/docs/images/hero_quadruped.png','A 9.5 kg quadruped with an active spine, built to study spine control.',1,0],
    ['Tiny Engineer','Home','Intermediate',75,'',null,'jamro/tiny-engineer/8821a07969788f52c232cab2c377d797524d4334/docs/tiny-engineer-preview.jpg','A small desktop robot that moves and changes its face as an AI assistant codes.',1,0],
    ['LeLamp','Home','Intermediate',70,'$260',233,'humancomputerlab/LeLamp/4a0ef2c7fedc1ddf8a1d48dc1dedb184938f2dac/docs/assets/images/README/lelamp_irl.jpg','An expressive robot lamp with five servo axes, a camera and programmable lights.',1,0],
    ['Endeavor II','Humanoid','Intermediate',69,'$600',538,'ProtoDane/EndeavorHumanoid/505f14886349d55372b30ec53242bbc46cef7fd2/media/main.jpg','A 50 cm 3D-printed humanoid built for agile combat moves and dance.',1,0],
    ['Poppy Humanoid','Humanoid','Advanced',68,'$8,000',7175,'poppy-project/poppy-humanoid/d66c8fbd6aa3ebbf9e38399cc56aae3c155ee991/doc/img/poppy-humanoid-github.jpg','A 3D-printed humanoid for research and education, with modular parts.',0,0],
    ['Stack-chan','Other','Beginner',63,'',null,'stack-chan/stack-chan/a01f520ef2f43e334360715b20aec7f2b5995e41/docs/images/stackchan.gif','A tiny JavaScript-driven desktop companion built on the M5Stack platform.',1,0]
  ].map(([name, type, level, score, cost, eur, img, desc, com, ready]) => {
    const c = convert(cost);
    return { name, owner: img.split('/')[0], type, level, score, cost: cost || 'Not stated', eur: c ? c.eur : null, approx: c ? c.approx : '', image: GH + img, desc, com: !!com, ready: !!ready };
  });
  const software = [
    ['Ultralytics YOLO','Perception','AGPL-3.0-only',1,'Beginner','Computer vision models and a Python package for detection, segmentation, pose and tracking.'],
    ['LeRobot','Robot learning','Apache-2.0',1,'Intermediate','A PyTorch library of models, datasets and tools for real-world robotics.'],
    ['whisper.cpp','Perception','MIT',1,'Intermediate',"A C/C++ port of OpenAI's Whisper speech recognition model, for fast offline transcription."],
    ['Piper','Speech','GPL-3.0-only',1,'Beginner','A fast, local neural text-to-speech engine, installed with pip as piper-tts.'],
    ['easynav_nav2_bridge','Navigation and mapping','Apache-2.0',1,'Intermediate','A ROS 2 adapter that lets Nav2 clients drive EasyNav without knowing it is not Nav2.'],
    ['Kairos','Middleware','Apache-2.0',1,'Advanced','A temporal and numeric PDDL planner in C++20, usable as a library, a command-line tool or a Python module.']
  ].map(([name, cat, lic, com, diff, desc]) => ({ name, cat, lic, com: !!com, diff, desc }));
  const models = [
    ['SmolVLA','Robot learning','Apache-2.0',1,'Intermediate','A small vision-language-action model that runs through LeRobot on SO-100 and SO-101 arms.'],
    ['Being-H0.5','Robot learning','Apache-2.0',1,'Advanced',"A 2B vision-language-action base model, meant to be post-trained on your own robot's data."],
    ['DECO','Robot arms','Apache-2.0',1,'Advanced','A compact diffusion-transformer policy for bimanual dexterous manipulation, with a tactile adapter.'],
    ['MolmoAct','Robot arms','Apache-2.0',0,'Advanced','A 7B vision-language-action model that reasons in space before it acts.'],
    ['H-JEPA','Robot learning','MIT',1,'Advanced','Hierarchical action-conditioned world models that plan visual tasks top-down.'],
    ['Light-O1','Humanoids','Apache-2.0',1,'Advanced','Turns a text instruction into whole-body humanoid motion, planning in language first.'],
    ['Diffusion Planner for Autoware','Cars','Apache-2.0',1,'Advanced',"A diffusion-based trajectory planner packaged as ONNX for Autoware's planning node."]
  ].map(([name, cat, lic, com, diff, desc]) => ({ name, cat, lic, com: !!com, diff, desc }));
  const types = [
    ['Robot arm','Robot arms',80,'jess-moss/koch-v1-1/1a553e1fa7d5404b51bbd83b99b0f7eba54888e0/pictures/Follower_And_Leader_Arm.jpg'],
    ['Wheeled','Wheeled',93,'LevinTamir/MARPY/79edbec15a9e35e40845a0a2c5e67aeef37e966d/docs/images/final_assembly1.jpeg'],
    ['Quadruped','Quadrupeds',58,'runeharlyk/SpotMicroESP32-Leika/2b594d602ba17f9540042dee8cd755adad615dc7/images/leika.jpg'],
    ['Drone','Drones',51,'Degas01/bio-inspired_ornithopter/5452951ff4bbd21ee3a1bd2b492d35c89593168d/robin_source/docs/figures/IMG_6206.jpg'],
    ['Humanoid','Humanoids',39,'Roboparty/roboto_origin/c71fd9287d28104dca111d7c25b908fa3f45f8e4/assets/1280X1280.JPEG'],
    ['Self-driving 1:10','Self-driving 1:10',20,'Jayden-boop/WRO-2025/5f06ce544e3f53c2732a72621d463a6b3f765d2d/v-photos/Car_Front.jpg'],
    ['Home','Home robots',19,'liyiteng/AlohaMini/17c6a98d79881a45ab869c1f392ed89c0723a298/AlohaMini1/docs/media/alohamini_git.png'],
    ['Other','Other robots',115,'madelinegannon/koriobots/3cb1d7ebbd38546eddf231056d3d88b01f0b1c3b/assets/hardware/koriobots_cable_drum.jpg']
  ].map(([id, label, count, img]) => ({ id, label, count, image: GH + img, href: 'Hub Explore.dc.html?type=' + encodeURIComponent(id) }));
  const collections = [
    ['Ready to build',21,'?ready=1'],['Beginner',31,'?level=Beginner'],['Under €200',31,'?cost=300'],['3D printable',322,''],['Has a 3D model',59,''],
    ['Commercial use allowed',355,'?license=commercial'],['Works with AI',77,'?q=AI'],['Guide in English',392,''],['Guides in Chinese',68,''],['Guides in Japanese',17,'']
  ].map(([name, count, q]) => ({ name, count, href: 'Hub Explore.dc.html' + q }));
  return { stats: { robots: 475, software: 808, ai: 79, ready: 21 }, robots, software, models, types, collections, levels: ['Beginner','Intermediate','Advanced'], rates: RATES };
})();
