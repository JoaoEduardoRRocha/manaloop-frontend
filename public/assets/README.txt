Vídeo de fundo da página principal
====================================

Para o vídeo aparecer na tela inicial, coloque o arquivo com um dos nomes abaixo:

  Strategic_Card_Game_Background_Animation.mp4

Em um destes locais:

1) PUBLIC (recomendado)
   Pasta: manaloop-frontend/public/assets/
   O app carrega em: /assets/Strategic_Card_Game_Background_Animation.mp4

2) SRC (alternativa)
   Pasta: manaloop-frontend/src/assets/
   Depois, em HomePage.tsx troque para:
   import videoBg from '../../assets/Strategic_Card_Game_Background_Animation.mp4'
   e use: src={videoBg} no <video>

Nome do arquivo deve ser exatamente igual (incluindo maiúsculas/minúsculas).
