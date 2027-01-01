# builds the world for wide screens, then the one for phones held upright, where the name stands in two rows
set -e; cd "$(dirname "$0")"; [ -x bake ] || gcc -O3 -march=native -fopenmp bake.c -o bake -lm; python3 world.py && python3 prep.py && ./bake | tail -1 && python3 pack.py | tail -2
T=$(mktemp -d); mkdir -p $T/world $T/site/w; cp world_tall.py $T/world/world.py; cp decor.py more.py prep.py pack.py bake $T/world/; (cd $T/world && python3 world.py && python3 prep.py && ./bake | tail -1 && SITE=../site python3 pack.py | tail -2); python3 tall.py $T; rm -rf $T
