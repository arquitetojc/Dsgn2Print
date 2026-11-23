# Snake Game Advanced
# Adjusting changes

from pathlib import Path
import turtle
import time
import random

delay = 0.1

score = 0
new_high_score_reached = False

# Save and read snake_records.txt in the exact same folder as this script
RECORDS_FILE = Path(__file__).resolve().parent / "snake_records.txt"


def load_high_score() -> int:
    """Read existing snake_records.txt and return the highest recorded score."""
    if not RECORDS_FILE.exists():
        return 0

    best_score = 0
    with RECORDS_FILE.open("r", encoding="utf-8") as file:
        for line in file:
            line = line.strip()
            if not line or ":" not in line:
                continue
            _, raw_score = line.rsplit(":", 1)
            try:
                parsed_score = int(raw_score.strip())
                if parsed_score > best_score:
                    best_score = parsed_score
            except ValueError:
                # Skip malformed lines gracefully
                continue

    return best_score


def save_record(player_name: str, record_score: int) -> None:
    cleaned_name = (player_name or "").strip() or "Anonymous"
    with RECORDS_FILE.open("a", encoding="utf-8") as file:
        file.write(f"{cleaned_name}: {record_score}\n")


def prompt_and_save_high_score() -> None:
    global new_high_score_reached
    if new_high_score_reached:
        name = wn.textinput("New High Score!", f"Score {high_score}! Enter your name:")
        save_record(name, high_score)
        new_high_score_reached = False
        # Refocus turtle window so WASD keys keep working immediately
        wn.listen()


def reset_game() -> None:
    global score, delay
    prompt_and_save_high_score()
    time.sleep(0.5)

    head.goto(0, 0)
    head.direction = "stop"

    for segment in segments:
        segment.goto(1000, 1000)
    segments.clear()

    score = 0
    delay = 0.1

    pen.clear()
    pen.write(
        "Score: {} | High Score: {}".format(score, high_score),
        align="center",
        font=("Courier", 24, "normal"),
    )


high_score = load_high_score()

# SETUP SCREEN
wn = turtle.Screen()
wn.title("Snake Game by @arquitetojc")
wn.bgcolor("#B5DE05")
wn.setup(width=800, height=600)
wn.tracer(0)

# RECTANGULAR BORDER
border = turtle.Turtle()
border.speed(0)
border.color("#243110")
border.penup()
border.hideturtle()
border.goto(-380, -270)
border.pendown()

border.pensize(4)
border.goto(380, -270)
border.goto(380, 240)
border.goto(-380, 240)
border.goto(-380, -270)
border.penup()

# SNAKE HEAD
head = turtle.Turtle()
head.speed(0)
head.shape("square")
head.color("#243110")
head.penup()
head.goto(0, 0)
head.direction = "stop"

# SNAKE FOOD
food = turtle.Turtle()
food.speed(0)
food.shape("circle")
food.color("#EAE6F1")
food.penup()
food.goto(20, 100)

# SNAKE GROWING BODY
segments = []

# PEN
pen = turtle.Turtle()
pen.speed(0)
pen.shape("square")
pen.color("#243110")
pen.penup()
pen.hideturtle()
pen.goto(0, 260)
pen.write(
    "Score: {} | High Score: {}".format(score, high_score),
    align="center",
    font=("Courier", 24, "normal"),
)


# FUNCTIONS
def go_up():
    if head.direction != "down":
        head.direction = "up"


def go_down():
    if head.direction != "up":
        head.direction = "down"


def go_left():
    if head.direction != "right":
        head.direction = "left"


def go_right():
    if head.direction != "left":
        head.direction = "right"


def move():
    if head.direction == "up":
        head.sety(head.ycor() + 20)
    if head.direction == "down":
        head.sety(head.ycor() - 20)
    if head.direction == "left":
        head.setx(head.xcor() - 20)
    if head.direction == "right":
        head.setx(head.xcor() + 20)


# KEYBOARD BINDINGS
wn.listen()
wn.onkeypress(go_up, "Up")
wn.onkeypress(go_down, "Down")
wn.onkeypress(go_left, "Left")
wn.onkeypress(go_right, "Right")

# MAIN GAME LOOP
while True:
    wn.update()

    # CHECK COLLISION W BORDER
    if head.xcor() > 370 or head.xcor() < -370 or head.ycor() > 230 or head.ycor() < -270:
        reset_game()

    # CHECK COLLISION W FOOD
    if head.distance(food) < 20:
        x = random.randrange(-340, 341, 20)
        y = random.randrange(-240, 201, 20)
        food.goto(x, y)

        new_segment = turtle.Turtle()
        new_segment.speed(0)
        new_segment.shape("square")
        new_segment.color("#EAE6F1")
        new_segment.penup()
        segments.append(new_segment)

        delay = max(0.04, delay - 0.01)

        score += 10
        if score > high_score:
            high_score = score
            new_high_score_reached = True

        pen.clear()
        pen.write(
            "Score: {} | High Score: {}".format(score, high_score),
            align="center",
            font=("Courier", 24, "normal"),
        )

    # Move end segments first (reverse order)
    for index in range(len(segments) - 1, 0, -1):
        x = segments[index - 1].xcor()
        y = segments[index - 1].ycor()
        segments[index].goto(x, y)

    # Move segment 0 to where the head is
    if len(segments) > 0:
        segments[0].goto(head.xcor(), head.ycor())

    move()

    # Check for head collision with the body segment
    for segment in segments:
        if segment.distance(head) < 20:
            reset_game()
            break

    time.sleep(delay)
