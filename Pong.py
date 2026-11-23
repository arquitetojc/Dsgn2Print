# From https://www.online-ide.com/pygame - pong game
# Pong against the computer. The Up and Down arrows move your paddle. First to 5 wins.
import random
import pygame

pygame.init()
WIDTH, HEIGHT = 480, 320
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Pong")
clock = pygame.time.Clock()
font = pygame.font.Font(None, 48)
small_font = pygame.font.Font(None, 26)

BG = (17, 24, 39)
FG = (229, 231, 235)
NET = (55, 65, 81)
ACCENT = (52, 211, 153)
WIN_SCORE = 5

player = pygame.Rect(16, HEIGHT // 2 - 30, 10, 60)
computer = pygame.Rect(WIDTH - 26, HEIGHT // 2 - 30, 10, 60)
ball = pygame.Rect(0, 0, 10, 10)
scores = [0, 0]  # yours, the computer's


def serve(direction):
    """The ball starts in the middle, heading left (-1) or right (1) at a random slant."""
    global ball_x, ball_y, vx, vy
    # The position is kept in floats: a Rect holds whole pixels only, which would lose slow movement
    ball_x, ball_y = WIDTH / 2 - 5, HEIGHT / 2 - 5
    vx = 4 * direction
    vy = random.uniform(-2.5, 2.5)


def bounce_off(paddle):
    """Send the ball back a little faster. Hitting it off-center sends it off at a steeper angle."""
    global vx, vy
    vx = max(-9, min(9, -vx * 1.05))
    vy = max(-6, min(6, vy + (ball.centery - paddle.centery) / 10))


serve(random.choice([-1, 1]))

while True:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            raise SystemExit
        if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE and max(scores) >= WIN_SCORE:
            scores = [0, 0]
            serve(random.choice([-1, 1]))

    playing = max(scores) < WIN_SCORE
    if playing:
        keys = pygame.key.get_pressed()
        if keys[pygame.K_UP]:
            player.y -= 5
        if keys[pygame.K_DOWN]:
            player.y += 5
        player.clamp_ip(screen.get_rect())

        # The computer follows the ball, a little slower than you can move
        if computer.centery < ball.centery - 6:
            computer.y += 3
        elif computer.centery > ball.centery + 6:
            computer.y -= 3
        computer.clamp_ip(screen.get_rect())

        ball_x += vx
        ball_y += vy
        ball.topleft = (int(ball_x), int(ball_y))
        if ball.top <= 0 or ball.bottom >= HEIGHT:  # off the top or bottom wall
            vy = -vy
            ball_y = max(0, min(HEIGHT - ball.height, ball_y))
        # Checking the direction as well stops the ball bouncing twice off the same paddle
        if ball.colliderect(player) and vx < 0:
            bounce_off(player)
        if ball.colliderect(computer) and vx > 0:
            bounce_off(computer)
        # Past a paddle: a point to the other side, and the next serve goes toward the loser
        if ball.right < 0:
            scores[1] += 1
            serve(1)
        elif ball.left > WIDTH:
            scores[0] += 1
            serve(-1)

    screen.fill(BG)
    for y in range(0, HEIGHT, 20):  # the dashed net
        pygame.draw.rect(screen, NET, (WIDTH // 2 - 1, y + 5, 2, 10))
    pygame.draw.rect(screen, ACCENT, player, border_radius=3)
    pygame.draw.rect(screen, FG, computer, border_radius=3)
    pygame.draw.rect(screen, FG, ball, border_radius=5)
    for i, x in enumerate((WIDTH // 4, WIDTH * 3 // 4)):
        text = font.render(str(scores[i]), True, FG)
        screen.blit(text, text.get_rect(center=(x, 30)))
    if not playing:
        winner = "You win!" if scores[0] > scores[1] else "The computer wins"
        text = font.render(winner, True, ACCENT)
        screen.blit(text, text.get_rect(center=(WIDTH // 2, HEIGHT // 2)))
        hint = small_font.render("Press Space to play again", True, FG)
        screen.blit(hint, hint.get_rect(center=(WIDTH // 2, HEIGHT // 2 + 36)))
    pygame.display.flip()
    clock.tick(60)