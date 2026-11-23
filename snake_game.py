"""
Written by: Jose-Claudio
Date: 07 Nov 2026

CST8279 | Final Assignment

Simple Python Game
"""

import turtle
import random
import time

from pathlib import Path # https://www.geeksforgeeks.org/python/pathlib-module-in-python/

DELAY = 0.1
RECORDS_FILE = Path(__file__).resolve().parent / "snake_records.txt" # Module 8 CST8279

MOVES = {
    "up": (0, 20),
    "down": (0, -20),
    "left": (-20, 0),
    "right": (20, 0),
}
OPPOSITES = {"up": "down", "down": "up", "left": "right", "right": "left"}

score = 0
high_score = 0
beat_high_score = False
segments = []

def make_turtle(shape, color, pos=(0, 0)):
    t = turtle.Turtle()
    t.speed(0)
    t.shape(shape)
    t.color(color)
    t.penup()
    t.goto(*pos)
    return t

def load_high_score():
    if not RECORDS_FILE.exists():
        return 0
    best = 0
    with RECORDS_FILE.open("r", encoding="utf-8") as f:
        for line in f:
            if ":" in line:
                _, val = line.rsplit(":", 1)
                try:
                    best = max(best, int(val.strip()))
                except ValueError:
                    continue
    return best

def save_record(name, value):
    clean_name = (name or "").strip() or "Anonymous"
    with RECORDS_FILE.open("a", encoding="utf-8") as f:
        f.write(f"{clean_name}: {value}\n")

def update_score():
    pen.clear()
    pen.write(
        f"Score: {score} | High Score: {high_score}",
        align="center",
        font=("Courier", 22, "normal"),
    )

def set_direction(new_dir):
    if head.direction != OPPOSITES[new_dir]:
        head.direction = new_dir

def reset_game():
    global score, beat_high_score
    if beat_high_score:
        name = wn.textinput("New High Score!", f"Score: {high_score} — Enter your name:")
        save_record(name, high_score)
        beat_high_score = False
        wn.listen()

    time.sleep(0.5)
    head.goto(0, 0)
    head.direction = "stop"
    for seg in segments:
        seg.goto(1000, 1000)
    segments.clear()
    score = 0
    update_score()

# Screen & border
wn = turtle.Screen()
wn.title("Snake Game")
wn.bgcolor("#B5DE05")
wn.setup(width=800, height=600)
wn.tracer(0)

border = make_turtle("square", "#243110", (-380, -270))
border.hideturtle()
border.pensize(4)
border.pendown()
for x, y in [(380, -270), (380, 240), (-380, 240), (-380, -270)]:
    border.goto(x, y)

head = make_turtle("square", "#243110", (0, 0))
head.direction = "stop"
food = make_turtle("circle", "#EAE6F1", (20, 100))

pen = make_turtle("square", "#243110", (0, 260))
pen.hideturtle()

high_score = load_high_score()
update_score()

wn.listen()
for key, direction in [("Up", "up"), ("Down", "down"), ("Left", "left"), ("Right", "right")]:
    wn.onkeypress(lambda d=direction: set_direction(d), key)

# Main loop
while True:
    wn.update()

    if abs(head.xcor()) > 370 or head.ycor() > 230 or head.ycor() < -270:
        reset_game()

    if head.distance(food) < 20:
        food.goto(random.randrange(-340, 341, 20), random.randrange(-240, 201, 20))
        segments.append(make_turtle("square", "#EAE6F1", (1000, 1000)))
        score += 10
        if score > high_score:
            high_score = score
            beat_high_score = True
        update_score()

    for i in range(len(segments) - 1, 0, -1):
        segments[i].goto(segments[i - 1].xcor(), segments[i - 1].ycor())
    if segments:
        segments[0].goto(head.xcor(), head.ycor())

    if head.direction in MOVES:
        dx, dy = MOVES[head.direction]
        head.goto(head.xcor() + dx, head.ycor() + dy)

    for seg in segments:
        if seg.distance(head) < 20:
            reset_game()
            break

    time.sleep(DELAY)