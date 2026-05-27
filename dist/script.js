function bestMove(symbol, boardIndex){

  let board = boards[boardIndex];
  let opponent = symbol === "O" ? "X" : "O";

  let bestScore = -999999;
  let bestMoveIndex = null;

  for(let i = 0; i < 9; i++){

    if(board[i]) continue;

    let score = 0;

    // simulate move
    board[i] = symbol;

    /* =========================
       SMALL BOARD WIN
    ========================= */

    if(winCheck(board) === symbol){
      score += 1000;
    }

    /* =========================
       BIG BOARD SETUP
    ========================= */

    let tempBig = [...big];

    if(winCheck(board) === symbol){
      tempBig[boardIndex] = symbol;

      // winning big board
      if(winCheck(tempBig) === symbol){
        score += 5000;
      }

      // create 2-in-row on big board
      score += evaluateBigBoard(tempBig, symbol) * 200;
    }

    /* =========================
       SEND OPPONENT LOGIC
    ========================= */

    let sendBoard = i;

    // avoid giving free move
    if(big[sendBoard]){
      score -= 500;
    }

    // dangerous board?
    if(!big[sendBoard]){

      let oppBoard = boards[sendBoard];

      // can opponent win there?
      for(let j = 0; j < 9; j++){

        if(!oppBoard[j]){

          oppBoard[j] = opponent;

          if(winCheck(oppBoard) === opponent){
            score -= 900;
          }

          oppBoard[j] = null;
        }
      }

      // avoid sending to center board
      if(sendBoard === 4){
        score -= 80;
      }
    }

    /* =========================
       BLOCK OPPONENT
    ========================= */

    board[i] = opponent;

    if(winCheck(board) === opponent){
      score += 850;
    }

    board[i] = symbol;

    /* =========================
       POSITIONAL STRATEGY
    ========================= */

    // center
    if(i === 4){
      score += 40;
    }

    // corners
    if([0,2,6,8].includes(i)){
      score += 20;
    }

    // randomness to avoid repetitive play
    score += Math.random() * 10;

    // undo move
    board[i] = null;

    /* =========================
       BEST MOVE PICK
    ========================= */

    if(score > bestScore){
      bestScore = score;
      bestMoveIndex = i;
    }
  }

  return bestMoveIndex;
}

/* =========================
   BIG BOARD EVALUATION
========================= */

function evaluateBigBoard(bigBoard, symbol){

  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  let score = 0;

  for(let line of wins){

    let count = 0;
    let empty = 0;

    for(let pos of line){

      if(bigBoard[pos] === symbol){
        count++;
      }

      if(bigBoard[pos] === null){
        empty++;
      }
    }

    // strong future line
    if(count === 2 && empty === 1){
      score += 5;
    }

    // weaker setup
    if(count === 1 && empty === 2){
      score += 2;
    }
  }

  return score;
}