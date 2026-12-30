# อาคารอเนกประสงค์ M5.6

Building 02 faces the courtyard on the west side of the plan. In the GLB, +Y is up, +X runs to the right when seen from the court, and +Z points toward the viewer. The site transform puts the front post line at (-0.70, 0, 39.72) and rotates the building by +90 degrees around Y. Dimensions are estimates from the plan and the survey photographs. The 15 m front is split into three bays. The back store follows the sloping site boundary and stays closed.

The roof, ceiling and beam switches apply to the assembly. Dedicated wall, post and ceiling views omit obstructions. Returning to ปะรำ restores the full assembly. Left and right are from the courtyard looking at the hall.

The rear murals use separate survey strips. The lower right mural and the landscape by the right roundel have small areas filled from the nearby painted rocks and water where portable barriers obscure the surface. The gables and inner faces use separate survey plates. Sculpted details, relief depths, roof pitches and unseen faces are approximations. Loose equipment, freestanding floodlight towers and items in storage are excluded.

## Build and checks

Use the project dependencies for three, sharp and esbuild. Set PICTURES to a private directory containing the 68 upright survey JPEGs in filename order from IMG20261230123454 through IMG20261230124012. Use a 1580 px long edge and names courtref1_0.jpg through courtref1_67.jpg. Keep originals outside dist.

```sh
node ceremony/build.cjs
node pavilion/proofs.cjs ceremony ceremony-front ceremony-inside ceremony-roof ceremony-posts ceremony-ceiling ceremony-wall-left ceremony-wall-center ceremony-wall-right ceremony-west ceremony-east ceremony-left ceremony-right ceremony-plan site exterior street court
node build.cjs
node ceremony/check.cjs
node pavilion/check.cjs
```
