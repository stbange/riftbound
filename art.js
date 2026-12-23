const shapes = {
  hero: `<path fill="#44247a" d="M37 45L21 54 4 94 46 85 75 94 94 83 71 50Z"/><path fill="#8a56cd" d="M24 53L9 89 36 67 66 56 93 83 75 56Z"/><path fill="#231931" d="M35 57L28 91 44 92 50 80 55 92 73 91 64 58Z"/><path fill="#7651bd" d="M16 45Q18 14 49 4Q77 9 84 46L67 62 47 69 27 59Z"/><path fill="#ac84ef" stroke="none" d="M20 40Q26 13 49 7L65 14 46 13 33 23Z"/><path fill="#170f26" stroke="#f4c572" d="M22 46Q31 27 50 20Q71 29 78 46L63 60 47 63 31 56Z"/><path stroke="#b899ff" stroke-width="6" d="M35 43L42 46M64 43L57 46"/><path fill="#54358b" d="M23 51L48 60 75 51 65 67 39 74Z"/><path fill="#ffc657" d="M49 57L56 65 49 73 42 65Z"/><path stroke="#ffdfa1" d="M78 80L90 32"/><path fill="#b995fd" d="M84 30L93 18 98 32 89 41Z"/>`,
  chest: `<path fill="#9c441c" d="M9 46Q9 23 23 22L69 14Q86 13 92 33V73L32 90 8 73Z"/><path fill="#64270e" d="M32 89V45L92 32V74Z"/><path fill="#da7825" d="M32 54Q32 29 18 23L72 15Q91 15 92 40Z"/><path fill="#ffd45b" d="M8 41L32 52 92 39V48L32 62 8 50ZM8 69L32 81 92 65V75L32 91 8 77Z"/><path fill="#ffbf35" d="M29 79V51Q29 28 15 24L26 21Q39 23 39 49V79ZM78 70V42Q78 20 64 17L74 14Q88 16 88 39V68Z"/><path fill="#ffe781" d="M49 48L70 43V60L60 69 49 65Z"/><path d="M60 51V59" stroke-width="6"/><path fill="#fffdb4" stroke="none" d="M44 4L48 21 61 24 48 28 44 42 41 28 28 24 41 21Z"/>`,
  wolf: `<path fill="#738298" d="M12 9L35 25 52 20 68 25 89 8 84 42 96 62 82 59 84 76 63 70 50 92 35 71 15 77 19 59 4 64 17 42Z"/><path fill="#262036" d="M19 22L25 42 36 34ZM81 22L75 42 65 34ZM15 42L45 51 50 71 56 51 86 41 71 61 53 83 43 77 32 61Z"/><path fill="#e1dfdc" stroke="none" d="M50 24L39 35 50 55 62 35ZM17 51L30 68 45 70 37 61ZM83 51L70 68 55 70 64 60ZM50 58L36 74 51 86 64 74Z"/><path stroke="#ff4738" stroke-width="6" d="M29 49L40 54M71 49L60 54"/><path d="M42 70H58L50 77Z"/>`,
  gem: `<path fill="#6324a2" d="M25 67L6 46 8 28 25 35 41 67 72 43 93 34 88 63 56 85Z"/><path fill="#ad71ff" d="M22 45L49 6 73 38 56 86 40 86Z"/><path fill="#592295" d="M49 7L55 43 73 38 56 86 42 85 55 43 22 45Z"/><path fill="#f3d9ff" stroke="none" d="M27 43L48 12 39 40Z"/><path fill="#575472" d="M7 84L25 66 39 72 50 85 67 68 81 71 94 86 54 92Z"/>`,
  skull: `<path fill="#ffe2b4" d="M30 69Q6 64 14 33C24 -1 78 -1 87 34Q94 65 71 69L66 86 34 86Z"/><path fill="#391728" d="M24 40L44 48Q24 70 24 40M75 40L55 48Q75 70 75 40M50 56L45 66H55Z"/><path d="M43 77V86M56 77V86"/>`,
};
export function art(k) {
  return (
    '<svg class="art" viewBox="0 0 100 100" stroke="#211425" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">' +
    shapes[k] +
    "</svg>"
  );
}
