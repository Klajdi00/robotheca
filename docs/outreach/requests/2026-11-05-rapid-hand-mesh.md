# Issue: RAPID Hand's empty mesh file (posted 2026-11-05)

Drafted 2026-11-05 for the owner (item 22.25, point 2). **The owner's OK
2026-11-05 (item 22.26.1): posted as drafted from the owner's account
(Klajdi00):** https://github.com/SYSU-RoboticsLab/RAPID-Hand/issues/4
(checked again just before: the file still 84 bytes at 1767d5b, no issue
about IMCPF, issues open, not archived). The first of the day's 5. No
follow-up unless the creator answers.

## Facts behind it (GitHub API, 2026-11-05)

- Repository not archived, issues open (2 open), newest commit 1767d5b of
  2026-04-21 (inside 12 months); no issue mentions IMCPF.
- `RapidHandHardware/mechanical_structure/rapidhand_description/meshes/IMCPF.STL`
  is 84 bytes at that commit: a binary STL header saying 0 triangles. The
  URDF `RapidHandHardware/mechanical_structure/rapidhand_description/urdf/rapidhand.urdf`
  uses it, so MuJoCo refuses the model ("number of faces should be
  between 1 and 200000").
- A file of the same name, 161,484 bytes, is in
  `RapidTeleop/assets/robots/hands/rapid_hand/meshes/IMCPF.STL`.

## The issue

**Title:** rapidhand_description: IMCPF.STL is empty (84 bytes)

Hi, and thank you for sharing RAPID Hand openly!

While loading `RapidHandHardware/mechanical_structure/rapidhand_description/urdf/rapidhand.urdf`
in MuJoCo, we found that one of the meshes it uses is empty:
`RapidHandHardware/mechanical_structure/rapidhand_description/meshes/IMCPF.STL`
is 84 bytes at commit 1767d5b, an STL header with no triangles, so
simulators and viewers can't load that link.

There is a file with the same name in
`RapidTeleop/assets/robots/hands/rapid_hand/meshes/IMCPF.STL` (161,484
bytes). If it is the same part, copying it over may be all it needs, but
you know your model best.

RAPID Hand is listed on Robotheca, a library of open-source robots, and we
would love to let people try it in their browser once the file is
complete.

Klajdi, Robotheca (contact@robotheca.org)
