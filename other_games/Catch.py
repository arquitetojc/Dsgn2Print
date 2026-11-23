# From https://www.online-ide.com/pygame - catch game
# Catch the falling stars with the basket: the left and right arrow keys move it.
# Five misses and the game is over. Press Space to play again.
import random
import pygame

pygame.init()
WIDTH, HEIGHT = 480, 320
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Catch the stars")
clock = pygame.time.Clock()
font = pygame.font.Font(None, 28)
big_font = pygame.font.Font(None, 56)

SKY = (12, 18, 38)
GOLD = (250, 204, 21)
BLUE = (96, 165, 250)
TEXT = (226, 232, 240)
STAR = 16  # a star's size in pixels
MAX_MISSES = 5


def new_star():
    return [random.randint(10, WIDTH - STAR - 10), -float(STAR)]   # x, y: just above the window


def reset():
    """Start a new game."""
    global stars, score, missed, speed, timer
    stars = [new_star()]
    score, missed = 0, 0
    speed = 2.5  # how far the stars fall each frame; it grows with every catch
    timer = 0


basket = pygame.Rect(WIDTH // 2 - 40, HEIGHT - 28, 80, 14)
reset()

while True:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            raise SystemExit
        if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE and missed >= MAX_MISSES:
            reset()

    if missed < MAX_MISSES:
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            basket.x -= 7
        if keys[pygame.K_RIGHT]:
            basket.x += 7
        basket.clamp_ip(screen.get_rect())

        timer += 1
        if timer >= 50:            # a new star about once a second
            timer = 0
            stars.append(new_star())
        for star in stars[:]:      # a copy of the list, since stars are removed from it in the loop
            star[1] += speed
            rect = pygame.Rect(star[0], int(star[1]), STAR, STAR)
            if rect.colliderect(basket):
                stars.remove(star)
                score += 1
                speed += 0.15
            elif rect.top > HEIGHT:    # fell past the bottom
                stars.remove(star)
                missed += 1

    screen.fill(SKY)
    for x, y in stars:
        pygame.draw.circle(screen, GOLD, (x + STAR // 2, int(y) + STAR // 2), STAR // 2)
    pygame.draw.rect(screen, BLUE, basket, border_radius=5)
    screen.blit(font.render(f"Caught {score}   Missed {missed}/{MAX_MISSES}", True, TEXT), (10, 8))
    if missed >= MAX_MISSES:
        text = big_font.render("Game over", True, TEXT)
        screen.blit(text, text.get_rect(center=(WIDTH // 2, HEIGHT // 2 - 16)))
        hint = font.render("Press Space to play again", True, TEXT)
        screen.blit(hint, hint.get_rect(center=(WIDTH // 2, HEIGHT // 2 + 24)))
    pygame.display.flip()
    clock.tick(60)