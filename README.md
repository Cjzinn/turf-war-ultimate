# ⚔️ Turf War: Ultimate (Tic-Tac-Toe)

> "Grove Street King! Respect is everything."

![Preview do Projeto](./Screen.png)
![Preview do Projeto](./Screen1.png)

Você pode visualizar o projeto através [deste link](https://cjzinn.github.io/turf-war-ultimate/).

## 💻 Sobre o Projeto

**Turf War** é uma reinterpretação do clássico Jogo da Velha com a temática de disputa de territórios do **GTA San Andreas**. O jogo coloca frente a frente as gangues **Grove Street Families (X)** e **Ballas (O)**.

O diferencial deste projeto é o **Modo Ultimate (V2)**, uma versão estratégica e complexa onde 9 jogos da velha ocorrem simultaneamente dentro de um tabuleiro maior.

## ⚙️ Funcionalidades

* **🎮 Dois Modos de Jogo:**
    * **V1 (Clássico):** O tradicional 3x3 para partidas rápidas.
    * **V2 (Ultimate):** O tabuleiro 9x9 estratégico para jogadores avançados.
* **🎨 UI Temática:**
    * Fonte estilo "Graffiti" (*Permanent Marker*).
    * Cores neon (Verde Grove vs Roxo Ballas).
    * Indicadores visuais de "Turno" e "Alvo" (onde jogar).
* **🧠 Lógica Avançada (V2):**
    * A jogada em uma célula pequena determina o tabuleiro onde o oponente deve jogar.
    * Sistema de "Free Move" estratégico ao conquistar territórios.

## 📜 Regras do Modo Ultimate (V2)

O Jogo da Velha Ultimate funciona de forma diferente:

1.  **O Tabuleiro:** Existem 9 tabuleiros pequenos dentro de 1 grande.
2.  **O Movimento:** Se você marcar o canto **superior direito** de um tabuleiro pequeno, o seu oponente é obrigado a jogar no tabuleiro **superior direito** do jogo grande.
3.  **A Conquista (Regra Especial):** Se a sua jogada fechar uma trinca e **ganhar** um tabuleiro pequeno, o oponente ganha um **"Free Move"** (Movimento Livre), podendo jogar em qualquer tabuleiro disponível na próxima rodada.
4.  **Vitória Final:** Vence quem conquistar 3 tabuleiros grandes em linha (Horizontal, Vertical ou Diagonal).

## 🛠️ Tecnologias Utilizadas

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## 🚀 Como testar na sua máquina

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/Cjzinn/turf-war-ultimate.git

## 🧠 Destaque do Código

A lógica de validação de movimento no Modo V2 é o coração do projeto. O código verifica não apenas se a célula está vazia, mas se o jogador está respeitando a regra de movimento forçado ou se ganhou o direito de jogar livremente.

```javascript
// Exemplo da regra de "Free Move" ao ganhar um tabuleiro
if (boardWonJustNow) {
    // Se a jogada conquistou um tabuleiro, o adversário joga ONDE QUISER.
    nextAllowedBoard = null; 
} else {
    // Regra Padrão: O adversário deve jogar no tabuleiro correspondente à célula clicada
    nextAllowedBoard = cellIndex;
}