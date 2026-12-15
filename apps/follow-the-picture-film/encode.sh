#!/bin/sh
# Encode rendered frames into the homepage cuts.
# sh encode.sh <desktop-frames> <phone-frames> <out-dir>
set -eu
desk=$1; phone=$2; out=$3
mkdir -p "$out"
fps=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['fps'])" "$desk/render.json")
# Canvas PNGs are full-range sRGB; convert to limited-range BT.709. Light temporal
# denoise plus deband smooths gradient steps without softening edges.
vf_common='hqdn3d=0:0:2:2,deband=1thr=0.012:2thr=0.012:3thr=0.012:range=12:blur=1'
x264='aq-mode=3:aq-strength=0.9:deblock=-1,-1:psy-rd=1.0,0.1:bframes=4:ref=4:keyint=60:min-keyint=30'
enc() {
  ffmpeg -hide_banner -loglevel error -y -framerate "$fps" -i "$1/frame-%04d.png" -an \
    -vf "$2,$vf_common,scale=out_range=limited:in_color_matrix=bt709:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
    -c:v libx264 -preset veryslow -profile:v high -level:v 4.2 -crf "$3" -tune animation -x264-params "$x264" \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$4"
  ffmpeg -hide_banner -loglevel error -xerror -i "$4" -f null -
}
# H.264 Level 4.2 caps a frame at 8704 macroblocks, so desktop is delivered at 1440x1500
# (8460 MBs); render it with --scale 1.5. Phone renders at --scale 1.5 too.
enc "$desk" "scale=1440:1500:in_range=full:out_range=full:flags=lanczos" "${DESKTOP_CRF:-26}" "$out/follow-the-picture.mp4"
enc "$phone" "scale=1080:994:in_range=full:out_range=full:flags=lanczos" "${PHONE_CRF:-26}" "$out/follow-the-picture-phone.mp4"
# Poster: the same still the homepage has used since release (ATEM multiview, 6.33 s).
ffmpeg -hide_banner -loglevel error -y -ss 6.333 -i "$out/follow-the-picture.mp4" -frames:v 1 \
  -q:v 3 "$out/follow-the-picture.jpg"
ls -l "$out"
