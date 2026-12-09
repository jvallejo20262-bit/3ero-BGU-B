#!/usr/bin/env bash
# Convierte los videos originales a 9:16 (1080x1920, 30 fps, sin audio) y recorta el tramo usado.
set -e
S=assets/source; O=public/footage; mkdir -p $O
V="scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30,setsar=1"
H="scale=-2:1920:flags=lanczos,unsharp=5:5:0.8,fps=30,setsar=1"
enc="-an -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p"
# ciudad (vertical)
ffmpeg -v error -y -ss 0.5 -t 6 -i $S/vertical.mp4 -vf "$V" $enc $O/ciudad.mp4
# oficina (horizontal → recorte 9:16 sobre la persona)
ffmpeg -v error -y -ss 13.6 -t 6 -i $S/people.mp4 -vf "crop=405:720:20:0,$H" $enc $O/oficina.mp4
# bicicleta (horizontal → recorte 9:16 centrado en el ciclista)
ffmpeg -v error -y -ss 2.5 -t 6 -i $S/bicycle.mp4 -vf "crop=405:720:500:0,$H" $enc $O/bici.mp4
# gimnasio (vertical)
ffmpeg -v error -y -ss 1.5 -t 6 -i $S/gym.mp4 -vf "$V" $enc $O/gym.mp4
# yoga (vertical)
ffmpeg -v error -y -ss 9.5 -t 6 -i $S/yoga.mp4 -vf "$V" $enc $O/yoga.mp4
echo ok
