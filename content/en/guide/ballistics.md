# Ballistics and accuracy
Every gun has charts on its own page. This one compares all of them, then follows a bullet from the muzzle through a body and into a wall. The numbers come straight from the game.
{{ballistics}}
## Four numbers that make a bullet
| Number | Unit | What it decides |
|---|---|---|
| Energy | Joules | Wound size, whether a vest holds, whether a wall holds |
| Penetration | Centimeters | How deep it goes, and whether it reaches the person behind |
| Bone cost | Centimeters | How much penetration each bone takes away |
| Muzzle velocity | Meters per second | How soon it arrives, and how far it drops |

Energy is mass times speed squared, divided by two. Speed matters more than weight, which is why the light, fast [[weapons/ar]] still has three times the energy of a 9mm pistol.

More energy does not always mean deeper. A [[weapons/musket]] has more than an AK, but its lead ball flattens on impact and leaves nearly everything in the body.
## In flight
- Most bullets lose almost no energy within 250 meters. The [[weapons/barrett]], [[weapons/vss]], [[weapons/musket]], [[weapons/sawnoff]] and [[weapons/aa12]] are the exceptions. Air slows theirs down.
- Bullets drop. Sights are zeroed at a fixed distance, so aim higher beyond it.
- Lead moving targets. At 100 meters an AK round takes 0.14 seconds and a 9mm takes 0.27, and a running person has moved over a meter by then.
## Through a body
A person standing still, shot from the front. Brighter means more of the bullet's force stays there, and a worse wound.
{{bodies}}
- Nearly every rifle and pistol goes through from the front, so always check who is standing behind.
- The head is the hardest. It is not thick, but it has skull all the way around.
- Arms are the thinnest. A bullet usually leaves only 10 or 20% of its force there.
- How bad it really is depends on the organ. See [[guide/body]].
### How hard is bone?
A thigh bone counts as 1, and the others are compared with it. The chart shows how much penetration an AK loses to each.
{{bones}}
### Five shotgun shells
Changing shells turns one shotgun into five weapons. These show a single pellet.
{{ammobodies}}
## Armor
Hit from the front at 10 meters. The number is **the chance it stops the bullet**.
{{armor}}
- Glancing hits are easier to stop. Straight-on hits get through most often.
- A bullet that gets through is slower, so the vest still took some of it for you.
- Stopped bullets hurt too. The force becomes a blunt injury and can crack ribs.
- Against [[attachments/ap]], a vest is only a third as hard.
- Bomb vests go off when hit. Please do not test this for us.
## What it goes through
One shot from 10 meters. The number is **how much speed is left on the other side**.
{{through}}
- Wooden doors, car doors and car windows are not cover.
- Brick takes 2,600 joules and concrete takes 9,500. Keep hitting the same block and it breaks, and then nothing protects whoever is behind it.
- Steel doors can be beaten. More energy means a better chance.
- Bullets get knocked slightly off course, so shooting through doors is not very precise.
## Gunshots
{{loud}}
- People who hear a shot get scared, more so up close. When someone standing around starts looking about, they are on alert.
- Keep shooting in one place and people far away slowly get used to it.
- A bullet passing within 1.5 meters of a head is scarier than any sound.
## Explosions
Explosions hurt in two ways, pressure and fragments. Pressure falls off very quickly with distance. Fragments depend on what is in the way.
{{blasts}}
| Explosive | TNT (kg) | Fragments |
|---|---|---|
| 40mm grenade | 0.08 | 300 |
| [[weapons/grenade]] | 0.25 | 350 |
| [[items/mine]] | 0.5 | - |
| [[weapons/c4]] (one block) | 0.75 | 60 |
| [[items/drum]] | 0.8 | - |
| [[weapons/rocket]] (recoilless) | 0.9 | 180 |
| [[weapons/drone]] | 1 | 600 |
| [[weapons/missile]] (Patriot) | 1.2 | 520 |
| [[weapons/missile]] (standard) | 2.4 | 800 |
| [[weapons/missile]] (Hellfire) | 3.6 | 260 |

- A hand grenade gives about 470 kPa at 1 meter, 90 at 2 and only 25 at 4. Too much of it on the chest hurts the lungs first.
- Behind a wall, fragments cannot reach you and only 15% of the pressure does.
- Within 1 meter there is also a fireball, which can set clothes on fire.
- C4 has few fragments and relies on pressure, so put it right against the target. A grenade is the opposite.
## What makes spread worse
| Action | Spread |
|---|---|
| Crouching | About 30% less |
| Walking | 0.8 degrees more |
| Sprinting | Up to 1.3 degrees more |
| Jumping | 1.2 degrees more |
| Firing without a pause | A little more each shot, recovers when you stop |

One degree of spread is a circle about 44 cm wide at 25 meters, and 87 cm at 50.
## What attachments change
| Attachment | Effect |
|---|---|
| [[attachments/reddot]] | 15% less spread when aiming |
| [[attachments/holo]] | 20% less spread when aiming |
| [[attachments/prism]] | 40% less spread when aiming |
| [[attachments/comp]] | 20% less spread per shot, 32% less climb |
| [[attachments/suppressor]] | 30% of the sound, 65% of the alert range |
| [[attachments/choke]] | Pellets spread 45% less |
| [[attachments/ap]] | 70% more penetration, 45% lower bone cost |
## Try it yourself
1. Put a [[items/geldummy]] in the [[maps/lab]], turn on X-ray and compare the wound channels.
2. Build a brick wall and a concrete wall with the [[tools/builder]], with someone behind each.
3. Lock a row of people with [[tools/drag-pin]], fire a [[weapons/barrett]] from the side, and count.
