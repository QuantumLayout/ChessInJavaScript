let chessboard = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];
let detailedChessboard = [
    [{pieceName: "r", id: 1, hasMoved: false, color: "black"}, {pieceName: "n", id: 2, color: "black"}, {pieceName: "b", id: 3, color: "black"}, {pieceName: "q", id: 4, color: "black"}, {pieceName: "k", id: 5, hasMoved: false, color: "black"}, {pieceName: "b", id: 6, color: "black"}, {pieceName: "n", id: 7, color: "black"}, {pieceName: "r", id: 8, hasMoved: false, color: "black"}],
    [{pieceName: "p", id: 9, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 10, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 11, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 12, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 13, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 14, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 15, hasPawnMoved: false, moveNo: 0, color: "black"}, {pieceName: "p", id: 16, hasPawnMoved: false, moveNo: 0, color: "black"}],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
    [{pieceName: "P", id: 17, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 18, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 19, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 20, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 21, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 22, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 23, hasPawnMoved: false, moveNo: 0, color: "white"}, {pieceName: "P", id: 24, hasPawnMoved: false, moveNo: 0, color: "white"}],
    [{pieceName: "R", id: 25, hasMoved: false, color: "white"}, {pieceName: "N", id: 26, color: "white"}, {pieceName: "B", id: 27, color: "white"}, {pieceName: "Q", id: 28, color: "white"}, {pieceName: "K", id: 29, hasMoved: false, color: "white"}, {pieceName: "B", id: 30, color: "white"}, {pieceName: "N", id: 31, color: "white"}, {pieceName: "R", id: 32, hasMoved: false, color: "white"}]
];
const stockfish = new Worker(
    "./stockfish 18/stockfish-18-lite-single.js"
);
const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const pieces = ["R", "N", "B", "K", "Q"];
let oColumn = null;
const errorElement = document.getElementById("errors");
const mainMsg = document.querySelector(".main-messages");
let boardNotation;
let hasGameStarted = false;
let hasGameEnded = false;
let positionHistory = new Map();
let halfmoveClock = 0;
let hasStopped;
function logError(errorCode, info = ''){
    if(errorCode === -1){
        console.error("Error code -1: You hung you king in one move. But thankfully, since you're too dumb, we will let you play another move. -- Illegal move");
        errorElement.textContent = "Error code -1: You hung you king in one move. -- Illegal move";
    }
    else if(errorCode === 0){
        console.error("Error code 0: INASELY CATOSTROPHICALLY HORIZONTALLY VERTICALLY INUMAGINABLY IMAGINABLE FATAL ERROR -- Invalid move");
        errorElement.textContent = "Error code 0: FATAL ERROR -- Invalid move";
    }
    else if(errorCode === 1){
        console.error("Error code 1: INASELY CATOSTROPHICALLY FATAL ERROR -- Invalid notation");
        errorElement.textContent = "Error code 1: ERROR -- Invalid notation";
    }
    else if(errorCode > 1 && errorCode < 15){
        console.error(`Something went wrong -- backend:`);
        console.error(`Error code ${errorCode}: Cannot determine who's turn it is while converting notation to index! -- ${info} notation`);
    }
    else if(errorCode > 15 && errorCode < 100){
        console.error(`Something went wrong -- backend:`);
        console.error(`Error code ${errorCode}: Cannot determine if the move is valid or not -- ${info}`);
    }
    else if(errorCode >= 100){
        console.log(`Correctly determined user error -- backend:`);
        console.log(`user error code ${errorCode}: User provided illegal move -- because: ${info}`);
    }
}
function notationToIndex(notation, whosTurn, oRow, oColumn){
    notation = notation.toString();
    let notationArray = notation.split("");
    let piece;
    let file;
    let rank;
    let isCheck = false;
    let isCapture = false;
    let newPiece;
    // ACTUAL notation to index algorithm I guess:
    if(notation.length === 3 && pieces.includes(notation[0])){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(2, "Regular case");
                return;
            }
            if(files.includes(notationArray[1]) && Number(notationArray[2]) >= 1 && Number(notationArray[2]) <= 8){
                file = notationArray[1];
                rank = Number(notationArray[2]);
            }
            else{
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }

    else if(notation.length === 2 && files.includes(notation[0])) {
        if(whosTurn === "white"){
            piece = "P";
        }
        else if(whosTurn === "black"){
            piece = "p";
        }
        else {
            logError(3, "Pawn moving");
            return;
        }
        if(files.includes(notationArray[0]) && Number(notationArray[1]) >= 1 && Number(notationArray[1]) <= 8){
            file = notationArray[0];
            rank = Number(notationArray[1]);
        }
        else{
            logError(1);
            return;
        }
    }

    else if(notation.length === 4 && notation[1] === "x") {
        if(files.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = "P";
            }
            else if(whosTurn === "black"){
                piece = "p";
            }
            else {
                logError(4.1, "Pawn Capture")
                return;
            }
        }
        else if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(4.2, "Piece Capture")
                return;
            }
        }
        else{
            logError(1);
            return;
        }
        if(files.includes(notationArray[2]) && Number(notationArray[3]) >= 1 && Number(notationArray[3]) <= 8){
            file = notationArray[2];
            rank = Number(notationArray[3]);
            isCapture = true;
        }
        else{
            logError(1);
            return;
        }
    }
    else if(notation.length === 4 && (notation[3] === "+" || notation[3] === "#")){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(5, "Piece Check")
                return;
            }
        }
        else{
            logError(1);
            return;
        }
        if(files.includes(notationArray[1]) && Number(notationArray[2]) >= 1 && Number(notationArray[2]) <= 8){
            file = notationArray[1];
            rank = Number(notationArray[2]);
            isCheck = true;
        }
        else{
            logError(1);
            return;
        }
    }
    else if(notation.length === 3 && (notation[2] === "+" || notation[2] === "#")){
        if(files.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = "P";
            }
            else if(whosTurn === "black"){
                piece = "p";
            }
            else {
                logError(6, "Pawn Check")
                return;
            }
        }
        else{
            logError(1);
            return;
        }
        if(files.includes(notationArray[0]) && Number(notationArray[1]) >= 1 && Number(notationArray[1]) <= 8){
            file = notationArray[0];
            rank = Number(notationArray[1]);
            isCheck = true;
        }
        else{
            logError(1);
            return;
        }
    }
    else if(notation.length === 5 && notation[1] === "x" && (notation[4] === "+" || notation[4] === "#")){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(7, "Piece Capture Check")
                return;
            }
        }
        else{
            logError(1);
            return;
        }
        if(files.includes(notationArray[2]) && Number(notationArray[3]) >= 1 && Number(notationArray[3]) <= 8){
            file = notationArray[2];
            rank = Number(notationArray[3]);
            isCapture = true;
            isCheck = true;
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 4 && pieces.includes(notation[0]) && (files.includes(notation[1]) || Number(notationArray[1]) >= 1 && Number(notationArray[1]) <= 8)){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(8, "Single disambiguated regular case");
                return;
            }
            if(files.includes(notationArray[2]) && Number(notationArray[3]) >= 1 && Number(notationArray[3]) <= 8){
                file = notationArray[2];
                rank = Number(notationArray[3]);
            }
            else{
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 5 && notation[2] === "x"){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(9, "Single disambiguated capture");
                return;
            }
            if(files.includes(notationArray[3]) && Number(notationArray[4]) >= 1 && Number(notationArray[4]) <= 8){
                file = notationArray[3];
                rank = Number(notationArray[4]);
                isCapture = true;
            }
            else{
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 5 && notation[1] !== "x" && (notation[4] === "+" || notation[4] === "#")){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(10, "Single disambiguated check");
                return;
            }
            if(files.includes(notationArray[2]) && Number(notationArray[3]) >= 1 && Number(notationArray[3]) <= 8){
                file = notationArray[2];
                rank = Number(notationArray[3]);
                isCheck = true;
            }
            else{
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 6 && notation[2] === "x" && (notation[5] === "+" || notation[5] === "#")){
        if(pieces.includes(notationArray[0])){
            if(whosTurn === "white"){
                piece = notationArray[0].toUpperCase();
            }
            else if(whosTurn === "black"){
                piece = notationArray[0].toLowerCase();
            }
            else {
                logError(11, "Single disambiguated capture check");
                return;
            }
            if(files.includes(notationArray[3]) && Number(notationArray[4]) >= 1 && Number(notationArray[4]) <= 8){
                file = notationArray[3];
                rank = Number(notationArray[4]);
                isCapture = true;
                isCheck = true;
            }
            else{
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation === "O-O"){
        return {
            isShortCastle: true,
            isCheck: false,
            isCastle: true,
            notation: "O-O"
        };
    }
    else if(notation === "O-O-O"){
        return {
            isLongCastle: true,
            isCheck: false,
            isCastle: true,
            notation: "O-O-O"
        };
    }
    else if(notation === "O-O+" || notation === "O-O#"){
        return {
            isShortCastle: true,
            isCheck: true,
            isCastle: true,
            notation: "O-O+"
        };
    }
    else if(notation === "O-O-O+" || notation === "O-O-O#"){
        return {
            isLongCastle: true,
            isCheck: true,
            isCastle: true,
            notation: "O-O-O+"
        };
    }
    else if(notation.length === 4 && notation[2] === "="){
        if(notation[3] === "Q" || notation[3] === "R" || notation[3] === "B" || notation[3] === "N"){
            if(whosTurn === "white"){
                newPiece = notationArray[3].toUpperCase();
                piece = "P"
            }
            else if(whosTurn === "black"){
                newPiece = notationArray[3].toLowerCase();
                piece = "p"
            }
            else {
                logError(12, "Regular pawn promotion");
                return;
            }
            if(files.includes(notation[0]) && Number(notation[1]) >= 1 && Number(notation[1]) <= 8){
                file = notation[0];
                rank = Number(notation[1]);
            }
            else {
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 5 && notation[2] === "=" && notation[4] === "+"){
        if(notation[3] === "Q" || notation[3] === "R" || notation[3] === "B" || notation[3] === "N"){
            if(whosTurn === "white"){
                newPiece = notationArray[3].toUpperCase();
                piece = "P"
            }
            else if(whosTurn === "black"){
                newPiece = notationArray[3].toLowerCase();
                piece = "p"
            }
            else {
                logError(13, "Check pawn promotion");
                return;
            }
            if(files.includes(notation[0]) && Number(notation[1]) >= 1 && Number(notation[1]) <= 8){
                file = notation[0];
                rank = Number(notation[1]);
                isCheck = true;
            }
            else {
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 6 && notation[4] === "=" && notation[1] === "x"){
        if(notation[5] === "Q" || notation[5] === "R" || notation[5] === "B" || notation[5] === "N"){
            if(whosTurn === "white"){
                newPiece = notationArray[5].toUpperCase();
                piece = "P"
            }
            else if(whosTurn === "black"){
                newPiece = notationArray[5].toLowerCase();
                piece = "p"
            }
            else {
                logError(13, "Capture pawn promotion");
                return;
            }
            if(files.includes(notation[2]) && Number(notation[3]) >= 1 && Number(notation[3]) <= 8){
                file = notation[2];
                rank = Number(notation[3]);
                isCapture = true;
            }
            else {
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length === 7 && notation[4] === "=" && notation[1] === "x" && (notation[6] === "+" || notation[6] === "#")){
        if(notation[5] === "Q" || notation[5] === "R" || notation[5] === "B" || notation[5] === "N"){
            if(whosTurn === "white"){
                newPiece = notationArray[5].toUpperCase();
                piece = "P";
            }
            else if(whosTurn === "black"){
                newPiece = notationArray[5].toLowerCase();
                piece = "p";
            }
            else {
                logError(14, "Capture check pawn promotion");
                return;
            }
            if(files.includes(notation[2]) && Number(notation[3]) >= 1 && Number(notation[3]) <= 8){
                file = notation[2];
                rank = Number(notation[3]);
                isCapture = true;
                isCheck = true;
            }
            else {
                logError(1);
                return;
            }
        }
        else {
            logError(1);
            return;
        }
    }
    else if(notation.length >= 5 && notation.length <= 7 && Number(notation[3]) >= 1 && Number(notation[3]) <= 8){
        console.log(`Oh well, you have what is called a doubly disambiguated move, which unfortunately this chess program DOES NOT SUPPORT, so please play another move.`);
        mainMsg.textContent = `Oh well, you have what is called a doubly disambiguated move, which unfortunately this chess program DOES NOT SUPPORT, so please play another move.`;
        return;
    }
    else {
        logError(1);
        return;
    }
    // Returning data back part:
    let row = 8 - rank;
    let column;
    switch(file){
        case "a":
            column = 0;
            break;
        case "b":
            column = 1;
            break;
        case "c":
            column = 2;
            break;
        case "d":
            column = 3;
            break;
        case "e":
            column = 4;
            break;
        case "f":
            column = 5;
            break;
        case "g":
            column = 6;
            break;
        case "h":
            column = 7;
            break;
        default:
            logError(1);
            return;
    }
    console.log("notationToIndex output: ", {
        piece: piece,
        destinationFile: column,
        originFile: oColumn,
        originRank: oRow,
        destinationRank: row,
        isCheck: isCheck,
        isCapture: isCapture,
        isCastle: false,
        isShortCastle: false,
        isLongCastle: false,
        newPiece: newPiece ?? null,
        notation: notation
    });
    return {
        piece: piece,
        destinationFile: column,
        originFile: oColumn,
        originRank: oRow,
        destinationRank: row,
        isCheck: isCheck,
        isCapture: isCapture,
        isCastle: false,
        isShortCastle: false,
        isLongCastle: false,
        newPiece: newPiece ?? null,
        notation: notation
    };
}
let printedNum = 1;
// Helper to physically move an <img> from one square to another in the DOM
// function movePieceDOM(fromRow, fromCol, toRow, toCol) {
//     const originSquare = document.querySelector(`.row.${CSS.escape(fromRow)} .square.${CSS.escape(fromCol)}`);
//     const destSquare = document.querySelector(`.row.${CSS.escape(toRow)} .square.${CSS.escape(toCol)}`);

//     if (originSquare && destSquare) {
//         const pieceImg = originSquare.querySelector('img');
//         if (pieceImg) {
//             destSquare.innerHTML = ''; // Clear target square (handles captures)
//             destSquare.appendChild(pieceImg); // Move image
//         }
//     }
// }

function destLoc(moveObj, legalMoveObj, whosTurn) {
    if (!moveObj) {
        logError(16, "Error in input passed into 'destLoc' as an arguement INCORRECTLY");
        return;
    }
    // --- 1. SHORT CASTLING (O-O) ---
    if (legalMoveObj.isShortCastle === true) {
        if (whosTurn === "white") {
            // JS Board updates
            chessboard[7][6] = "K"; // g1
            chessboard[7][5] = "R"; // f1
            chessboard[7][4] = " "; // Clear e1
            chessboard[7][7] = " "; // Clear h1

            detailedChessboard[7][6] = structuredClone(detailedChessboard[7][4]);
            detailedChessboard[7][5] = structuredClone(detailedChessboard[7][7]);
            detailedChessboard[7][6].hasMoved = true;
            detailedChessboard[7][5].hasMoved = true;

            // DOM Updates (Move King e1 -> g1, Move Rook h1 -> f1)
            renderBoard(chessboard);
        } else {
            // JS Board updates
            chessboard[0][6] = "k"; // g8
            chessboard[0][5] = "r"; // f8
            chessboard[0][4] = " "; // Clear e8
            chessboard[0][7] = " "; // Clear h8

            detailedChessboard[0][6] = structuredClone(detailedChessboard[0][4]);
            detailedChessboard[0][5] = structuredClone(detailedChessboard[0][7]);
            detailedChessboard[0][6].hasMoved = true;
            detailedChessboard[0][5].hasMoved = true;

            // DOM Updates (Move King e8 -> g8, Move Rook h8 -> f8)
            renderBoard(chessboard);
        }

        return;
    }

    // --- 2. LONG CASTLING (O-O-O) ---
    if (legalMoveObj.isLongCastle === true) {
        if (whosTurn === "white") {
            // JS Board updates
            chessboard[7][2] = "K"; // c1
            chessboard[7][3] = "R"; // d1
            chessboard[7][4] = " "; // Clear e1
            chessboard[7][0] = " "; // Clear a1

            detailedChessboard[7][2] = structuredClone(detailedChessboard[7][4]);
            detailedChessboard[7][3] = structuredClone(detailedChessboard[7][0]);
            detailedChessboard[7][2].hasMoved = true;
            detailedChessboard[7][3].hasMoved = true;

            // DOM Updates (Move King e1 -> c1, Move Rook a1 -> d1)
            renderBoard(chessboard);
        } else {
            // JS Board updates
            chessboard[0][2] = "k"; // c8
            chessboard[0][3] = "r"; // d8
            chessboard[0][4] = " "; // Clear e8
            chessboard[0][0] = " "; // Clear a8

            detailedChessboard[0][2] = structuredClone(detailedChessboard[0][4]);
            detailedChessboard[0][3] = structuredClone(detailedChessboard[0][0]);
            detailedChessboard[0][2].hasMoved = true;
            detailedChessboard[0][3].hasMoved = true;

            // DOM Updates (Move King e8 -> c8, Move Rook a8 -> d8)
            renderBoard(chessboard);
        }

        return;
    }
    // --- 3. EN PESSANT ---
    if(legalMoveObj.EP.isEP){
        chessboard[legalMoveObj.EP.index[0]][legalMoveObj.EP.index[1]] = ' ';
        detailedChessboard[legalMoveObj.EP.index[0]][legalMoveObj.EP.index[1]] = ' ';
    }
    // --- 4. STANDARD MOVES ---
    const row = moveObj.destinationRank;
    const column = moveObj.destinationFile;
    const piece = moveObj.newPiece ?? moveObj.piece;

    const toRemoveRow = legalMoveObj.removeRow;
    const toRemoveColumn = legalMoveObj.removeColumn;

    // Clear origin in 2D array
    chessboard[toRemoveRow][toRemoveColumn] = " ";
    chessboard[row][column] = piece;

    if ((piece === "P" || piece === "p") && detailedChessboard[toRemoveRow][toRemoveColumn].hasMoved === false) {
        detailedChessboard[toRemoveRow][toRemoveColumn].hasPawnMoved = true;
    }
    if ((piece === "K" || piece === "k" || piece === "R" || piece === "r") && detailedChessboard[toRemoveRow][toRemoveColumn].hasMoved === false) {
        detailedChessboard[toRemoveRow][toRemoveColumn].hasMoved = true;
    }
    
    detailedChessboard[row][column] = structuredClone(detailedChessboard[toRemoveRow][toRemoveColumn]);
    if(detailedChessboard[row][column].pieceName !== piece){
        detailedChessboard[row][column].pieceName = piece;
        delete detailedChessboard[row][column].hasPawnMoved;
    }
    detailedChessboard[toRemoveRow][toRemoveColumn] = ' ';
    // DOM Update for standard move
    renderBoard(chessboard);
}

// Separate helper for appending moves to <ol> list
function recordMoveNotation(moveObj, isCheck = null, isCheckamtePassed = null, ambiguityObj) {
    console.log(isCheckamtePassed);
    if (printedNum % 2 === 1) {
        let ol = document.querySelector("ol");
        const newP = document.createElement('p');
        const newLi = document.createElement('li');
        let currentMove = printedNum / 2 + 0.5;
        newP.textContent = isCheckamtePassed && moveObj.notation[moveObj.notation.length-1] !== "#" ? moveObj.notation.concat("#") : moveObj.notation;
        newP.textContent = isCheck && moveObj.notation[moveObj.notation.length-1] !== "+" && !isCheckamtePassed ? moveObj.notation.concat("+") : newP.textContent;
        if(ambiguityObj && ambiguityObj.validity === true){
            let newPArray = newP.textContent.split("");
            let c;
            switch(ambiguityObj.column){
                case 0:
                    c = "a";
                    break;
                case 1:
                    c = "b";
                    break;
                case 2:
                    c = "c";
                    break;
                case 3:
                    c = "d";
                    break;
                case 4:
                    c = "e";
                    break;
                case 5:
                    c = "f";
                    break;
                case 6:
                    c = "g";
                    break;
                case 7:
                    c = "h";
                    break;
                default:
                    logError(1);
                    return;
            }
            newPArray.splice(1, 0, ambiguityObj.ambiguity === "column" ? c : (8-ambiguityObj.row));
            newP.textContent = newPArray.join("");
        }
        newLi.classList.add(`li-element-no-${currentMove}`);
        newLi.appendChild(newP);
        ol.appendChild(newLi);
    } else {
        let currentMove = printedNum / 2;
        let li = document.querySelector(`ol li.li-element-no-${currentMove}`);
        if (li) {
            const newP = document.createElement('p');
            newP.textContent = isCheckamtePassed && moveObj.notation[moveObj.notation.length-1] !== "#" ? moveObj.notation.concat("#") : moveObj.notation;
            newP.textContent = isCheck && moveObj.notation[moveObj.notation.length-1] !== "+" && !isCheckamtePassed ? moveObj.notation.concat("+") : newP.textContent;
            if(ambiguityObj && ambiguityObj.validity === true){
                let newPArray = newP.textContent.split("");
                let c;
                switch(ambiguityObj.column){
                    case 0:
                        c = "a";
                        break;
                    case 1:
                        c = "b";
                        break;
                    case 2:
                        c = "c";
                        break;
                    case 3:
                        c = "d";
                        break;
                    case 4:
                        c = "e";
                        break;
                    case 5:
                        c = "f";
                        break;
                    case 6:
                        c = "g";
                        break;
                    case 7:
                        c = "h";
                        break;
                    default:
                        logError(1);
                        return;
                }
                newPArray.splice(1, 0, ambiguityObj.ambiguity === "column" ? c : (8-ambiguityObj.row));
                newP.textContent = newPArray.join("");
            }
            newP.style.marginLeft = `${100-li.children[0].offsetWidth}px`
            li.appendChild(newP);
        }
    }
    printedNum++;
}
function turnDecider(moveNumber){
    if(moveNumber % 2 === 1){
        return "white";
    }
    else if(moveNumber % 2 === 0){
        return "black";
    }
    else{
        logError(15, "Cannot decide who's turn it is");
    }
}
const pieceToInfo = {
    'r': { src: '../pieces/br.png', classList: 'black rook' },
    'n': { src: '../pieces/bn.png', classList: 'black knight' },
    'b': { src: '../pieces/bb.png', classList: 'black bishop' },
    'q': { src: '../pieces/bq.png', classList: 'black queen' },
    'k': { src: '../pieces/bk.png', classList: 'black king' },
    'p': { src: '../pieces/bp.png', classList: 'black pawn' },
    'R': { src: '../pieces/wr.png', classList: 'white rook' },
    'N': { src: '../pieces/wn.png', classList: 'white knight' },
    'B': { src: '../pieces/wb.png', classList: 'white bishop' },
    'Q': { src: '../pieces/wq.png', classList: 'white queen' },
    'K': { src: '../pieces/wk.png', classList: 'white king' },
    'P': { src: '../pieces/wp.png', classList: 'white pawn' }
};
function renderBoard(board) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let piece = board[r][c];
            let square = document.querySelector(`.row${r} .square${c}`);
            let existingImg = square.querySelector("img");

            existingImg ? existingImg.backgroundColor = "#00000000":console.log("nothing to do!");

            // 1. Square should be empty
            if (piece === ' ') {
                if (existingImg) square.innerHTML = "";
                continue;
            }

            let info = pieceToInfo[piece];
            
            // 2. Square already has an img element
            if (existingImg) {
                // Only update src if it changed (compares attributes to keep it reliable)
                if (existingImg.getAttribute("src") !== info.src) {
                    existingImg.src = info.src;
                    existingImg.className = info.classList;
                }
            } 
            // 3. Square needs a new img element
            else {
                let img = document.createElement("img");
                img.src = info.src;
                img.className = info.classList;
                square.appendChild(img);
            }
        }
    }
    darkSquares.forEach(element => element.style.backgroundColor = "#7f4d08");
    lightSquares.forEach(element => element.style.backgroundColor = "#ffb753");
}
function knightLegalSquares(currRow, currColumn){
    let legalSquares = [
        [currRow+2, currColumn+1], 
        [currRow+2, currColumn-1], 
        [currRow-2, currColumn+1], 
        [currRow-2, currColumn-1], 
        [currRow+1, currColumn+2], 
        [currRow-1, currColumn+2], 
        [currRow+1, currColumn-2], 
        [currRow-1, currColumn-2]
    ];
    for(let i = legalSquares.length - 1; i >= 0; i--){
        if(legalSquares[i][0] > 7 || legalSquares[i][1] > 7 || legalSquares[i][0] < 0 || legalSquares[i][1] < 0){
            legalSquares.splice(i, 1);
        }
    }
    return legalSquares;
}
function isMoveLegal(moveObj, whosTurn){
    // MUST BE A MOVE OBJECT RETURNED FROM notationToIndex();
    /* Reminder: Here's what a move object looks like:
    {
        piece: piece,
        destinationFile: column,
        originFile: oColumn,
        originRank: oRow,
        destinationRank: row,
        isCheck: isCheck,
        isCapture: isCapture,
        isCastle: false,
        isShortCastle: false,
        isLongCastle: false,
        newPiece: newPiece ?? null,
        notation: notation
    }
    */
    let row = moveObj.destinationRank;
    let column = moveObj.destinationFile;
    let piece = moveObj.piece;
    let oRow = moveObj.originRank;
    let oColumn = moveObj.originFile;
    let isValid = false;
    let possiblePieceIndexes = [];
    let originalPieceRow;
    let originalPieceColumn;
    let newPiece = moveObj.newPiece;
    let EP = false;
    if(moveObj.isCastle === true){
        console.log(whosTurn);
        if(whosTurn === "white"){
            console.log("WHITE CASTLE");
            if(
                moveObj.isShortCastle === true &
                chessboard[7][4] === 'K' &&
                chessboard[7][5] === ' ' &&
                chessboard[7][6] === ' ' &&
                chessboard[7][7] === 'R' &&
                detailedChessboard[7][4]?.hasMoved === false &&
                detailedChessboard[7][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(whosTurn)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[7][4] = ' ';
                tempBoard[7][5] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[7][4] = ' ';
                tempDetailedBoard[7][5] = detailedChessboard[7][4];
                if(isKingInDangerFakeBoard({color: whosTurn, position: [7, 5]}, tempBoard, tempDetailedBoard).result === false){
                    return {isValid: true, isShortCastle: true};
                }
            }
            else if(
                moveObj.isLongCastle === true &&
                chessboard[7][4] === 'K' &&
                chessboard[7][3] === ' ' &&
                chessboard[7][2] === ' ' &&
                chessboard[7][1] === ' ' &&
                chessboard[7][0] === 'R' &&
                detailedChessboard[7][4]?.hasMoved === false &&
                detailedChessboard[7][0]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(whosTurn)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[7][4] = ' ';
                tempBoard[7][3] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[7][4] = ' ';
                tempDetailedBoard[7][3] = detailedChessboard[7][4];
                if(isKingInDangerFakeBoard({color: whosTurn, position: [7, 3]}, tempBoard, tempDetailedBoard).result === false){
                    return {isValid: true, isLongCastle: true};
                }
            }
        }
        else {
            console.log("BLACK CASTLE");
            if(
                moveObj.isShortCastle === true &
                chessboard[0][4] === 'k' &&
                chessboard[0][5] === ' ' &&
                chessboard[0][6] === ' ' &&
                chessboard[0][7] === 'r' &&
                detailedChessboard[7][4]?.hasMoved === false &&
                detailedChessboard[7][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(whosTurn)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[0][4] = ' ';
                tempBoard[0][5] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[0][4] = ' ';
                tempDetailedBoard[0][5] = detailedChessboard[0][4];
                if(isKingInDangerFakeBoard({color: whosTurn, position: [0, 5]}, tempBoard, tempDetailedBoard).result === false){
                    return {isValid: true, isShortCastle: true};
                }
            }
            else if(
                moveObj.isLongCastle === true &&
                chessboard[0][4] === 'k' &&
                chessboard[0][3] === ' ' &&
                chessboard[0][2] === ' ' &&
                chessboard[0][1] === ' ' &&
                chessboard[0][0] === 'r' &&
                detailedChessboard[0][4]?.hasMoved === false &&
                detailedChessboard[0][0]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(whosTurn)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[0][4] = ' ';
                tempBoard[0][3] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[0][4] = ' ';
                tempDetailedBoard[0][3] = detailedChessboard[0][4];
                if(isKingInDangerFakeBoard({color: whosTurn, position: [0, 3]}, tempBoard, tempDetailedBoard).result === false){
                    return {isValid: true, isLongCastle: true};
                }
            }
        }
    }
    else if(moveObj.piece === "P"){
        if(moveObj.isCapture === false){
            let hasPawnBeenFound = false;
            for(let i=row;i<=row+2;i++){
                if(i < 0 || i > 7 || column < 0 || column > 7){
                    continue;
                }
                if(chessboard[i][column] === "P"){
                    if(i === row+1){
                        hasPawnBeenFound = true;
                        isValid = true;
                        originalPieceRow = i;
                        originalPieceColumn = column;
                        detailedChessboard[i][column].hasPawnMoved = true;
                        detailedChessboard[i][column].moveNo++;
                        break;
                    }
                    else if(i === row+2 && !detailedChessboard[i][column].hasPawnMoved){
                        hasPawnBeenFound = true;
                        isValid = true;
                        originalPieceRow = i;
                        originalPieceColumn = column;
                        detailedChessboard[i][column].hasPawnMoved = true;
                        detailedChessboard[i][column].moveNo++;
                        break;
                    }
                    else {
                        continue;
                    }
                }
                else if(chessboard[i][column] === ' '){  
                    continue;
                }
            }
            if(!hasPawnBeenFound){
                if(
                    oRow === 3 &&
                    (
                        (chessboard[oRow][oColumn+1] === 'p' && detailedChessboard[oRow][oColumn+1].moveNo === 2) ||
                        (chessboard[oRow][oColumn-1] === 'p' && detailedChessboard[oRow][oColumn-1].moveNo === 2)
                    ) &&
                    chessboard[row+1][column] === 'p'
                ){
                    hasPawnBeenFound = true;
                    isValid = true;
                    originalPieceRow = 3;
                    originalPieceColumn = oColumn;
                    EP = true;
                }
                else {
                    return {isValid: false};
                }
            }
        }
        else {
            if(chessboard[row+1][oColumn] === "P" && chessboard[row][column] !== ' ' && (oColumn === column + 1 || oColumn === column - 1) && column !== oColumn && detailedChessboard[row][column].color !== "white"){
                isValid = true;
                originalPieceRow = row+1;
                originalPieceColumn = oColumn;
                detailedChessboard[row+1][oColumn].hasPawnMoved = true;
                newPiece = moveObj.newPiece ?? null;
            }
        }
    }
    else if(moveObj.piece === "p"){
        if(moveObj.isCapture === false){
            let hasPawnBeenFound = false;
            for(let i=row;i>=row-2;--i){
                if(i < 0 || i > 7 || column < 0 || column > 7){
                    continue;
                }
                if(chessboard[i][column] === "p"){
                    if(i === row-1){
                        hasPawnBeenFound = true;
                        isValid = true;
                        originalPieceRow = i;
                        originalPieceColumn = column;
                        detailedChessboard[i][column].hasPawnMoved = true;
                        detailedChessboard[i][column].moveNo++;
                        break;
                    }
                    else if(i === row-2 && !detailedChessboard[i][column].hasPawnMoved){
                        hasPawnBeenFound = true;
                        isValid = true;
                        originalPieceRow = i;
                        originalPieceColumn = column;
                        detailedChessboard[i][column].hasPawnMoved = true;
                        detailedChessboard[i][column].moveNo++;
                        break;
                    }
                    else {
                        continue;
                    }
                }
                else if(chessboard[i][column] === ' '){  
                    continue;
                }
            }
            if(!hasPawnBeenFound){
                if(
                    oRow === 4 &&
                    (
                        (chessboard[oRow][oColumn+1] === 'P' && detailedChessboard[oRow][oColumn+1].moveNo === 2) ||
                        (chessboard[oRow][oColumn-1] === 'P' && detailedChessboard[oRow][oColumn-1].moveNo === 2)
                    ) &&
                    chessboard[row-1][column] === 'P'
                ){
                    hasPawnBeenFound = true;
                    isValid = true;
                    originalPieceRow = 4;
                    originalPieceColumn = oColumn;
                    EP = true;
                }
                else {
                    return {isValid: false};
                }
            }
        }
        else {
            if(row-1 < 0){
                console.log("shrug");
            }
            else if(chessboard[row-1][oColumn] === "p" && chessboard[row][column] !== ' ' && column !== oColumn && (oColumn === column + 1 || oColumn === column - 1) && detailedChessboard[row][column].color !== "black"){
                isValid = true;
                originalPieceRow = row-1;
                originalPieceColumn = oColumn;
                detailedChessboard[row-1][oColumn].hasPawnMoved = true;
            }
        }
    }
    else if(moveObj.piece === "N"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color !== "white")){
            let isKnightFound = false;
            let knightSquares = knightLegalSquares(row, column);
            for(let indexArray of knightSquares){
                if(chessboard[indexArray[0]][indexArray[1]] === "N"){
                    isKnightFound = true;
                    isValid = true;
                    possiblePieceIndexes.push([indexArray[0], indexArray[1]]);
                }
            }
            if(!isKnightFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "n"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color !== "black")){
            let isKnightFound = false;
            for(let indexArray of knightLegalSquares(row, column)){
                if(chessboard[indexArray[0]][indexArray[1]] === "n"){
                    isKnightFound = true;
                    isValid = true;
                    possiblePieceIndexes.push([indexArray[0], indexArray[1]]);
                }
            }
            if(!isKnightFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "R"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "black")){
            let isRookFound = false;
            up : for(let i=row-1;i>=0;--i){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'R'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "R"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            down : for(let i=row+1;i<=7;i++){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'R'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "R"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            left : for(let i=column-1;i>=0;--i){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'R'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "R"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            right : for(let i=column+1;i<=7;i++){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'R'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "R"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            if(!isRookFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "r"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "white")){
            let isRookFound = false;
            up : for(let i=row-1;i>=0;--i){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'r'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "r"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            down : for(let i=row+1;i<=7;i++){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'r'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "r"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            left : for(let i=column-1;i>=0;--i){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'r'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "r"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            right : for(let i=column+1;i<=7;i++){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'r'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "r"){
                    isValid = true;
                    isRookFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            if(!isRookFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "B"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "black")){
            let isBishopFound = false;
            upRight : for(let i=row-1 , j = column+1 ; i>=0 && j <=7 ; --i , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'B'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "B"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            upLeft : for(let i=row-1 , j = column-1 ; i>=0 && j >=0 ; --i , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'B'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "B"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downRight : for(let i=row+1 , j = column+1 ; i<=7 && j <=7 ; i++ , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'B'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "B"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downLeft : for(let i=row+1 , j = column-1 ; i<=7 && j>=0 ; i++ , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'B'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "B"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            if(!isBishopFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "b"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "white")){
            let isBishopFound = false;
            upRight : for(let i=row-1 , j = column+1 ; i>=0 && j <=7 ; --i , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'b'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "b"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            upLeft : for(let i=row-1 , j = column-1 ; i>=0 && j >=0 ; --i , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'b'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "b"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downRight : for(let i=row+1 , j = column+1 ; i<=7 && j <=7 ; i++ , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'b'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "b"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downLeft : for(let i=row+1 , j = column-1 ; i<=7 && j>=0 ; i++ , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'b'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "b"){
                    isValid = true;
                    isBishopFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            if(!isBishopFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "Q"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "black")){
            let isQueenFound = false;
            up : for(let i=row-1;i>=0;--i){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'Q'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            down : for(let i=row+1;i<=7;i++){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'Q'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            left : for(let i=column-1;i>=0;--i){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'Q'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            right : for(let i=column+1;i<=7;i++){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'Q'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            upRight : for(let i=row-1 , j = column+1 ; i>=0 && j <=7 ; --i , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'Q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            upLeft : for(let i=row-1 , j = column-1 ; i>=0 && j >=0 ; --i , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'Q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downRight : for(let i=row+1 , j = column+1 ; i<=7 && j <=7 ; i++ , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'Q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downLeft : for(let i=row+1 , j = column-1 ; i<=7 && j>=0 ; i++ , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'Q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "Q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            if(!isQueenFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "q"){
        console.log(moveObj.isCapture);
        console.log(chessboard[row][column]);
        console.log(detailedChessboard[row][column].color === "white");
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "white")){
            let isQueenFound = false;
            up : for(let i=row-1;i>=0;--i){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'q'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            down : for(let i=row+1;i<=7;i++){
                if(chessboard[i][column] !== ' ' && chessboard[i][column] !== 'q'){
                    break;
                }
                else if(chessboard[i][column] === ' '){
                    continue;
                }
                else if(chessboard[i][column] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, column]);
                    break;
                }
            }
            left : for(let i=column-1;i>=0;--i){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'q'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            right : for(let i=column+1;i<=7;i++){
                if(chessboard[row][i] !== ' ' && chessboard[row][i] !== 'q'){
                    break;
                }
                else if(chessboard[row][i] === ' '){
                    continue;
                }
                else if(chessboard[row][i] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([row, i]);
                    break;
                }
            }
            upRight : for(let i=row-1 , j = column+1 ; i>=0 && j <=7 ; --i , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            upLeft : for(let i=row-1 , j = column-1 ; i>=0 && j >=0 ; --i , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downRight : for(let i=row+1 , j = column+1 ; i<=7 && j <=7 ; i++ , j++){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            downLeft : for(let i=row+1 , j = column-1 ; i<=7 && j>=0 ; i++ , --j){
                if(chessboard[i][j] !== ' ' && chessboard[i][j] !== 'q'){
                    break;
                }
                else if(chessboard[i][j] === ' '){
                    continue;
                }
                else if(chessboard[i][j] === "q"){
                    isValid = true;
                    isQueenFound = true;
                    possiblePieceIndexes.push([i, j]);
                    break;
                }
            }
            if(!isQueenFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "K"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "black")){
            let isKingFound = false;
            let squares = [            
                [row-1,column],
                [row+1,column],
                [row,column-1],
                [row,column+1],
                [row-1,column+1],
                [row-1,column-1],
                [row+1,column+1],
                [row+1,column-1]
            ];
            for(let square of squares){
                if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                    continue;
                }
                if(chessboard[square[0]][square[1]] === "K"){
                    isKingFound = true;
                    isValid = true;
                    originalPieceRow = square[0];
                    originalPieceColumn = square[1];
                    break;
                }
            }
            if(!isKingFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    else if(moveObj.piece === "k"){
        if((moveObj.isCapture === false && chessboard[row][column] === ' ') || (moveObj.isCapture === true && chessboard[row][column] !== ' ' && detailedChessboard[row][column].color === "white")){
            let isKingFound = false;
            let squares = [            
                [row-1,column],
                [row+1,column],
                [row,column-1],
                [row,column+1],
                [row-1,column+1],
                [row-1,column-1],
                [row+1,column+1],
                [row+1,column-1]
            ];
            for(let square of squares){
                if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                    continue;
                }
                if(chessboard[square[0]][square[1]] === "k"){
                    isKingFound = true;
                    isValid = true;
                    originalPieceRow = square[0];
                    originalPieceColumn = square[1];
                    break;
                }
            }
            if(!isKingFound){
                return {isValid: false};
            }
        }
        else {
            return {isValid: false};
        }
    }
    console.log(oRow);
    console.log(oColumn);
    console.log(possiblePieceIndexes);
    if(possiblePieceIndexes.length){
        for(let [r, c] of possiblePieceIndexes){
            console.log(r);
            console.log(c);
            if(r === oRow && c === oColumn){
                if(possiblePieceIndexes.length > 1){
                    let rowOrColumn = "column";
                    possiblePieceIndexes.forEach(curr => {
                        if(curr[1] === c && curr[0] !== r){
                            rowOrColumn = "row";
                        }
                    })
                    return {
                        isValid: isValid,
                        removeRow: r,
                        removeColumn: c,
                        newPiece: newPiece,
                        ambiguityObj: {
                            validity: true,
                            ambiguity: rowOrColumn,
                            row: r,
                            column: c
                        },
                        EP: EP
                    }
                }
                return {
                    isValid: isValid,
                    removeRow: r,
                    removeColumn: c,
                    newPiece: newPiece,
                    ambiguityObj: {validity: false},
                    EP: EP
                }
            }
        }
        return {isValid: false};
    }
    else {
        console.log(originalPieceRow);
        console.log(originalPieceColumn);
        if(originalPieceRow !== oRow || originalPieceColumn !== oColumn){
            return {isValid: false};
        }
    }
    return {
        isValid: isValid,
        removeRow: originalPieceRow,
        removeColumn: originalPieceColumn,
        newPiece: newPiece,
        ambiguityObj: {validity: false},
        EP: { isEP: EP, index: [originalPieceRow, column] }
    }
}
function showLegalMoves(row, column, piece){
    let color;
    if(!piece){
        return;
    }
    else if(piece[0] === "b"){
        color = "black";
        piece = piece[1].toLowerCase();
    }
    else {
        color = "white";
        piece = piece[1].toUpperCase();
    }
    row = Number(row);
    column = Number(column);
    let captures = [];
    let moves = [];
    if(piece === "P"){
        if(detailedChessboard[row][column].hasPawnMoved === false){
            if(detailedChessboard[row-1]?.[column-1]?.color === "black"){
                captures.push([row-1, column-1]);
            }
            if(detailedChessboard[row-1]?.[column+1]?.color === "black"){
                captures.push([row-1, column+1]);
            }
            if(chessboard[row-1]?.[column] !== ' '){

            }
            else if(chessboard[row-1]?.[column] === ' ' && chessboard[row-2]?.[column] !== ' '){
                moves.push([row-1, column]);
            }
            else if(chessboard[row-1]?.[column] === ' ' && chessboard[row-2]?.[column] === ' '){
                moves.push([row-1, column]);
                moves.push([row-2, column]);
            }
        }
        else {
            if(detailedChessboard[row-1]?.[column-1]?.color === "black"){
                captures.push([row-1, column-1]);
            }
            if(detailedChessboard[row-1]?.[column+1]?.color === "black"){
                captures.push([row-1, column+1]);
            }
            if(chessboard[row-1]?.[column] === ' '){
                moves.push([row-1, column]);
            }
            if(
                row === 3 &&
                chessboard[row][column+1] === 'p' && detailedChessboard[row][column+1].moveNo === 2
            ){
                moves.push([row-1, column+1]);
            }
            if(
                row === 3 &&
                chessboard[row][column-1] === 'p' && detailedChessboard[row][column-1].moveNo === 2
            ){
                moves.push([row-1, column-1]);
            }
        }
    }
    else if(piece === "p"){
        if(detailedChessboard[row][column].hasPawnMoved === false){
            if(detailedChessboard[row+1]?.[column-1]?.color === "white"){
                captures.push([row+1, column-1]);
            }
            if(detailedChessboard[row+1]?.[column+1]?.color === "white"){
                captures.push([row+1, column+1]);
            }
            if(chessboard[row+1]?.[column] !== ' '){

            }
            else if(chessboard[row+1]?.[column] === ' ' && chessboard[row+2]?.[column] !== ' '){
                moves.push([row+1, column]);
            }
            else if(chessboard[row+1]?.[column] === ' ' && chessboard[row+2]?.[column] === ' '){
                moves.push([row+1, column]);
                moves.push([row+2, column]);
            }
        }
        else {
            if(detailedChessboard[row+1]?.[column-1]?.color === "white"){
                captures.push([row+1, column-1]);
            }
            if(detailedChessboard[row+1]?.[column+1]?.color === "white"){
                captures.push([row+1, column+1]);
            }
            if(chessboard[row+1]?.[column] === ' '){
                moves.push([row+1, column]);
            }
            if(
                row === 4 &&
                chessboard[row][column+1] === 'P' && detailedChessboard[row][column+1].moveNo === 2
            ){
                moves.push([row+1, column+1]);
            }
            if(
                row === 4 &&
                chessboard[row][column-1] === 'P' && detailedChessboard[row][column-1].moveNo === 2
            ){
                moves.push([row+1, column-1]);
            }
        }
    }
    else if(piece === "n" || piece === "N"){
        let knightColor = piece === "N" ? "white" : "black";
        let legalSquares = [
            [row+2, column+1], 
            [row+2, column-1], 
            [row-2, column+1], 
            [row-2, column-1], 
            [row+1, column+2], 
            [row-1, column+2], 
            [row+1, column-2], 
            [row-1, column-2]
        ];
        for(let i = legalSquares.length - 1; i >= 0; i--){
            let pRow = legalSquares[i][0];
            let pColumn = legalSquares[i][1];
            if(legalSquares[i][0] > 7 || legalSquares[i][1] > 7 || legalSquares[i][0] < 0 || legalSquares[i][1] < 0){
                continue;
            }
            if(detailedChessboard[pRow][pColumn].color === knightColor){
                continue;
            }
            if(detailedChessboard[pRow][pColumn].color && detailedChessboard[pRow][pColumn].color !== knightColor){
                captures.push([pRow, pColumn]);
            }
            else if(chessboard[pRow][pColumn] === ' '){
                moves.push([pRow, pColumn]);
            }
        }
    }
    else if(piece === "Q" || piece === "q" || piece === "R" || piece === "r"){
        let pieceColor = piece === piece.toUpperCase() ? "white" : "black";
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] === ' '){
                moves.push([i, column]);
            }
            else if(chessboard[i][column] !== ' ' && detailedChessboard[i][column].color === pieceColor){
                break;
            }
            else if(chessboard[i][column] !== ' ' && detailedChessboard[i][column].color !== pieceColor){
                captures.push([i, column]);
                break;
            }
        }
        up : for(let i=row-1;i>=0;i--){
            if(chessboard[i][column] === ' '){
                moves.push([i, column]);
            }
            else if(chessboard[i][column] !== ' ' && detailedChessboard[i][column].color === pieceColor){
                break;
            }
            else if(chessboard[i][column] !== ' ' && detailedChessboard[i][column].color !== pieceColor){
                captures.push([i, column]);
                break;
            }
        }
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] === ' '){
                moves.push([row, i]);
            }
            else if(chessboard[row][i] !== ' ' && detailedChessboard[row][i].color === pieceColor){
                break;
            }
            else if(chessboard[row][i] !== ' ' && detailedChessboard[row][i].color !== pieceColor){
                captures.push([row, i]);
                break;
            }
        }
        left : for(let i=column-1;i>=0;i--){
            if(chessboard[row][i] === ' '){
                moves.push([row, i]);
            }
            else if(chessboard[row][i] !== ' ' && detailedChessboard[row][i].color === pieceColor){
                break;
            }
            else if(chessboard[row][i] !== ' ' && detailedChessboard[row][i].color !== pieceColor){
                captures.push([row, i]);
                break;
            }
        }
    }
    if(piece === "Q" || piece === "q" || piece === "B" || piece === "b"){
        let pieceColor = piece === piece.toUpperCase() ? "white" : "black";
        upRight : for(let i=row-1, j=column+1;i>=0&&j<=7 ;i--, j++){
            if(chessboard[i][j] === ' '){
                moves.push([i, j]);
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color === pieceColor){
                break;
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color !== pieceColor){
                captures.push([i, j]);
                break;
            }
        }
        upLeft : for(let i=row-1, j=column-1;i>=0&&j>=0 ;i--, j--){
            if(chessboard[i][j] === ' '){
                moves.push([i, j]);
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color === pieceColor){
                break;
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color !== pieceColor){
                captures.push([i, j]);
                break;
            }
        }
        downRight : for(let i=row+1, j=column+1;i<=7&&j<=7 ;i++, j++){
            if(chessboard[i][j] === ' '){
                moves.push([i, j]);
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color === pieceColor){
                break;
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color !== pieceColor){
                captures.push([i, j]);
                break;
            }
        }
        downLeft : for(let i=row+1, j=column-1;i<=7&&j>=0 ;i++, j--){
            if(chessboard[i][j] === ' '){
                moves.push([i, j]);
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color === pieceColor){
                break;
            }
            else if(chessboard[i][j] !== ' ' && detailedChessboard[i][j].color !== pieceColor){
                captures.push([i, j]);
                break;
            }
        }
    }
    else if(piece === "K" || piece === "k"){
        let pieceColor = piece === "K" ? "white" : "black";
        if(piece === "K"){
            if(
                row === 7 &&
                column === 4 &&
                chessboard[7][5] === ' ' &&
                chessboard[7][6] === ' ' &&
                chessboard[7][7] === 'R' &&
                detailedChessboard[7][4]?.hasMoved === false &&
                detailedChessboard[7][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(pieceColor)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[7][4] = ' ';
                tempBoard[7][5] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[7][4] = ' ';
                tempDetailedBoard[7][5] = detailedChessboard[7][4];
                if(isKingInDangerFakeBoard({color: pieceColor, position: [7, 5]}, tempBoard, tempDetailedBoard).result === false){
                    moves.push([7, 6]);
                }
            }
            if(
                row === 7 &&
                column === 4 &&
                chessboard[7][3] === ' ' &&
                chessboard[7][2] === ' ' &&
                chessboard[7][1] === ' ' &&
                chessboard[7][7] === 'R' &&
                detailedChessboard[7][4]?.hasMoved === false &&
                detailedChessboard[7][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(pieceColor)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[7][4] = ' ';
                tempBoard[7][3] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[7][4] = ' ';
                tempDetailedBoard[7][3] = detailedChessboard[7][4];
                if(isKingInDangerFakeBoard({color: pieceColor, position: [7, 3]}, tempBoard, tempDetailedBoard).result === false){
                    moves.push([7, 2]);
                }
            }
        }
        else {
            if(
                row === 0 &&
                column === 4 &&
                chessboard[0][5] === ' ' &&
                chessboard[0][6] === ' ' &&
                chessboard[0][7] === 'r' &&
                detailedChessboard[0][4]?.hasMoved === false &&
                detailedChessboard[0][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(pieceColor)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[0][4] = ' ';
                tempBoard[0][5] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[0][4] = ' ';
                tempDetailedBoard[0][5] = detailedChessboard[0][4];
                if(isKingInDangerFakeBoard({color: pieceColor, position: [0, 5]}, tempBoard, tempDetailedBoard).result === false){
                    moves.push([0, 6]);
                }
            }
            if(
                row === 0 &&
                column === 4 &&
                chessboard[0][3] === ' ' &&
                chessboard[0][2] === ' ' &&
                chessboard[0][1] === ' ' &&
                chessboard[0][7] === 'r' &&
                detailedChessboard[0][4]?.hasMoved === false &&
                detailedChessboard[0][7]?.hasMoved === false &&
                isKingInDanger(getKingsPosition(pieceColor)).result === false
            ){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[0][4] = ' ';
                tempBoard[0][3] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[0][4] = ' ';
                tempDetailedBoard[0][3] = detailedChessboard[0][4];
                if(isKingInDangerFakeBoard({color: pieceColor, position: [0, 3]}, tempBoard, tempDetailedBoard).result === false){
                    moves.push([0, 2]);
                }
            }
        }
        let ksquares = [            
                [row-1,column],
                [row+1,column],
                [row,column-1],
                [row,column+1],
                [row-1,column+1],
                [row-1,column-1],
                [row+1,column+1],
                [row+1,column-1]
            ];
        for(let [r, c] of ksquares){
            if(r > 7 || r < 0 || c > 7 || c < 0){
                continue;
            }
            else if(chessboard[r][c] === ' '){
                moves.push([r, c]);
            }
            else if(chessboard[r][c] !== ' ' && detailedChessboard[r][c].color === pieceColor){
                continue;
            }
            else if(chessboard[r][c] !== ' ' && detailedChessboard[r][c].color !== pieceColor){
                captures.push([r, c]);
            }
        }
        // note, this is temporarily inside the king's movement's "else if", it should be for every piece movement
        // MAKE SURE TO FULLY IMPLEMENT THIS!! TRIPLE CHECK THAT IT FULLY WORKS!
        let doesMoveExposeKing = false;
        if(captures.length > 0){
            for(let i=captures.length-1;i>=0;--i){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]);
                tempBoard[row][column] = ' ';
                tempBoard[captures[i][0]][captures[i][1]] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard);
                tempDetailedBoard[row][column] = ' ';
                tempDetailedBoard[captures[i][0]][captures[i][1]] = detailedChessboard[row][column];
                
                if(isKingInDangerFakeBoard({color: color, position: [...captures[i]]}, tempBoard, tempDetailedBoard).result){
                    console.log("Move exposes king");
                    doesMoveExposeKing = true;
                    captures.splice(i, 1);
                }
            }
        }
        if(moves.length > 0){
            for(let i=moves.length-1;i>=0;--i){
                // cloning a new tempBoard
                let tempBoard = chessboard.map(row => [...row]); tempBoard[row][column] = ' '; tempBoard[moves[i][0]][moves[i][1]] = piece;
                // cloning a new detailedTempBoard
                let tempDetailedBoard = structuredClone(detailedChessboard); tempDetailedBoard[row][column] = ' '; tempDetailedBoard[moves[i][0]][moves[i][1]] = detailedChessboard[row][column];

                if(isKingInDangerFakeBoard({color: color, position: [...moves[i]]}, tempBoard, tempDetailedBoard).result){
                    console.log("Move exposes king");
                    doesMoveExposeKing = true;
                    moves.splice(i, 1);
                }
            }
        }
        return {
            captures: captures,
            moves: moves
        }
    }
    let doesMoveExposeKing = false;
    if(captures.length > 0){
        for(let i=captures.length-1;i>=0;--i){
            // cloning a new tempBoard
            let tempBoard = structuredClone(chessboard); tempBoard[row][column] = ' '; tempBoard[captures[i][0]][captures[i][1]] = piece;
            // cloning a new detailedTempBoard
            let tempDetailedBoard = structuredClone(detailedChessboard); tempDetailedBoard[row][column] = ' '; tempDetailedBoard[captures[i][0]][captures[i][1]] = detailedChessboard[row][column];
            if(isKingInDangerFakeBoard(getKingsPosition(color, tempBoard), tempBoard, tempDetailedBoard).result){
                console.log("Move exposes king");
                doesMoveExposeKing = true;
                captures.splice(i, 1);
            }
        }
    }
    if(moves.length > 0){
        for(let i=moves.length-1;i>=0;--i){
            // cloning a new tempBoard
            let tempBoard = structuredClone(chessboard); tempBoard[row][column] = ' '; tempBoard[moves[i][0]][moves[i][1]] = piece;
            // cloning a new detailedTempBoard
            let tempDetailedBoard = structuredClone(detailedChessboard); tempDetailedBoard[row][column] = ' '; tempDetailedBoard[moves[i][0]][moves[i][1]] = detailedChessboard[row][column];
            
            if(isKingInDangerFakeBoard(getKingsPosition(color, tempBoard), tempBoard, tempDetailedBoard).result){
                console.log("Move exposes king");
                doesMoveExposeKing = true;
                moves.splice(i, 1);
            }
        }
    }
    return {
        captures: captures,
        moves: moves
    }
    /* 
    This is what this function should return:
    return {
        captures: [[a, b], [c, d], [e, f]],
        moves: [[g, h], [i, j], [k, l]]
    };
    */
}
function displayLegalMoves(availableMovesObj){
    if(availableMovesObj.moves && availableMovesObj.moves.length > 0){
        for(let [r, c] of availableMovesObj.moves){
            let target = document.querySelector(`.row${r} .square${c}`);
            target.classList.toggle("move");
        }
    }
    if(availableMovesObj.captures && availableMovesObj.captures.length > 0){
        for(let [r, c] of availableMovesObj.captures){
            let target = document.querySelector(`.row${r} .square${c}`);
            target.classList.toggle("capture");
        }
    }
}
function getKingsPosition(color, givenBoard) {
    const board = givenBoard || chessboard;
    const targetKing = color === "white" ? "K" : "k";

    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            if (board[i][j] === targetKing) {
                return { color: color, position: [i, j] };
            }
        }
    }
}
function getKingsPositionFakeBoard(color, chessboard){
    if(color === "white"){
        for(let i=0;i<8;i++){
            for(let j=0;j<8;j++){
                if(chessboard[i][j] === "K"){
                    return {color: color, position: [i, j]};
                }
            }
        }
    }
    else if(color === "black"){
        for(let i=0;i<8;i++){
            for(let j=0;j<8;j++){
                if(chessboard[i][j] === "k"){
                    return {color: color, position: [i, j]};
                }
            }
        }
    }
}
function isKingInDanger(kingObj){
    // MUST BE A KING OBJECT RETURNED BY getKingsPosition();
    /* Reminder of what a king object looks like:
        {color: color, position: [row, column]}
    */
    let row = kingObj.position[0];
    let column = kingObj.position[1];
    let color = kingObj.color;
    let checkingPiecesLocation = [];
    let isInDanger = false;
    let possibleList;
    let rayId;
    if(color === "white"){
        if(chessboard?.[row-1]?.[column+1] === "p"){
                isInDanger = true;
                checkingPiecesLocation.push([row-1, column+1]);
        }
        else if(chessboard?.[row-1]?.[column-1] === "p"){
                isInDanger = true;
                checkingPiecesLocation.push([row-1, column-1]);
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "n"){
                isInDanger = true;
                checkingPiecesLocation.push([possibleRow, possibleColumn]);
            }
        }
        let possibleList1 = [];
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 1;
                break;
            }
            else {
                possibleList1.push([i, column]);
            }
        }
        let possibleList2 = [];
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 2;
                break;
            }
            else {
                possibleList2.push([i, column]);
            }
        }
        let possibleList3 = [];
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[row][i] !== "r" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 3;
                break;
            }
            else {
                possibleList3.push([row, i]);
            }
        }
        let possibleList4 = [];
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] !== "r" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 4;
                break;
            }
            else {
                possibleList4.push([row, i]);
            }
        }
        let possibleList5 = [];
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 5;
                break;
            }
            else {
                possibleList5.push([i, j]);
            }
        }
        let possibleList6 = [];
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 6;
                break;
            }
            else {
                possibleList6.push([i, j]);
            }
        }
        let possibleList7 = [];
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 7;
                break;
            }
            else {
                possibleList7.push([i, j]);
            }
        }
        let possibleList8 = [];
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 8;
                break;
            }
            else {
                possibleList8.push([i, j]);
            }
        }
        let squares = [            
            [row-1,column],
            [row+1,column],
            [row,column-1],
            [row,column+1],
            [row-1,column+1],
            [row-1,column-1],
            [row+1,column+1],
            [row+1,column-1]
        ];
        for(let square of squares){
            if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                continue;
            }
            if(chessboard[square[0]][square[1]] === "k"){
                
                isInDanger = true;
                checkingPiecesLocation.push([square[0], square[1]]);
            }
        }
        switch (rayId){
            case 1:
                possibleList = structuredClone(possibleList1);
                break;
            case 2:
                possibleList = structuredClone(possibleList2);
                break;
            case 3:
                possibleList = structuredClone(possibleList3);
                break;
            case 4:
                possibleList = structuredClone(possibleList4);
                break;
            case 5:
                possibleList = structuredClone(possibleList5);
                break;
            case 6:
                possibleList = structuredClone(possibleList6);
                break;
            case 7:
                possibleList = structuredClone(possibleList7);
                break;
            case 8:
                possibleList = structuredClone(possibleList8);
                break;
        }
    }
    else if(color === "black"){
        if(chessboard?.[row+1]?.[column+1] === "P"){
            
                isInDanger = true;
                checkingPiecesLocation.push([row+1, column+1]);
        }
        else if(chessboard?.[row+1]?.[column-1] === "P"){
            
                isInDanger = true;
                checkingPiecesLocation.push([row+1, column-1]);
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "N"){
                
                isInDanger = true;
                checkingPiecesLocation.push([possibleRow, possibleColumn]);
            }
        }
        let possibleList1 = [];
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 1;
                break;
            }
            else {
                possibleList1.push([i, column]);
            }
        }
        let possibleList2 = [];
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 2;
                break;
            }
            else {
                possibleList2.push([i, column]);
            }
        }
        let possibleList3 = [];
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 3;
                break;
            }
            else {
                possibleList3.push([row, i]);
            }
        }
        let possibleList4 = [];
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 4;
                break;
            }
            else {
                possibleList4.push([row, i]);
            }
        }
        let possibleList5 = [];
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 5;
                break;
            }
            else {
                possibleList5.push([i, j]);
            }
        }
        let possibleList6 = [];
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 6;
                break;
            }
            else {
                possibleList6.push([i, j]);
            }
        }
        let possibleList7 = [];
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 7;
                break;
            }
            else {
                possibleList7.push([i, j]);
            }
        }
        let possibleList8 = [];
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 8;
                break;
            }
            else {
                possibleList8.push([i, j]);
            }
        }
        let squares = [            
            [row-1,column],
            [row+1,column],
            [row,column-1],
            [row,column+1],
            [row-1,column+1],
            [row-1,column-1],
            [row+1,column+1],
            [row+1,column-1]
        ];
        for(let square of squares){
            if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                continue;
            }
            if(chessboard[square[0]][square[1]] === "K"){
                
                isInDanger = true;
                checkingPiecesLocation.push([square[0], square[1]]);
            }
        }
        switch (rayId){
            case 1:
                possibleList = structuredClone(possibleList1);
                break;
            case 2:
                possibleList = structuredClone(possibleList2);
                break;
            case 3:
                possibleList = structuredClone(possibleList3);
                break;
            case 4:
                possibleList = structuredClone(possibleList4);
                break;
            case 5:
                possibleList = structuredClone(possibleList5);
                break;
            case 6:
                possibleList = structuredClone(possibleList6);
                break;
            case 7:
                possibleList = structuredClone(possibleList7);
                break;
            case 8:
                possibleList = structuredClone(possibleList8);
                break;
        }
    }
    console.log("isKingInDanger output: ", {result: isInDanger, blockableSquares: possibleList, checkingPiecesList: checkingPiecesLocation});
    if(isInDanger){
        console.log(checkingPiecesLocation);
        return {result: true, blockableSquares: possibleList, checkingPiecesList: checkingPiecesLocation};
    }
    else {
        return {result: false};
    }
}
function isKingInDangerFakeBoard(kingObj, chessboard, detailedChessboard){
    // MUST BE A KING OBJECT RETURNED BY getKingsPosition();
    /* Reminder of what a king object looks like:
        {color: color, position: [row, column]}
    */
    // Please pass a fake board as an arguement too <3
    let row = kingObj.position[0];
    let column = kingObj.position[1];
    let color = kingObj.color;
    let checkingPiecesLocation = [];
    let isInDanger = false;
    let possibleList;
    let rayId;
    if(color === "white"){
        if(chessboard?.[row-1]?.[column+1] === "p"){
                isInDanger = true;
                checkingPiecesLocation.push([row-1, column+1]);
        }
        else if(chessboard?.[row-1]?.[column-1] === "p"){
                isInDanger = true;
                checkingPiecesLocation.push([row-1, column-1]);
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "n"){
                isInDanger = true;
                checkingPiecesLocation.push([possibleRow, possibleColumn]);
            }
        }
        let possibleList1 = [];
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 1;
                break;
            }
            else {
                possibleList1.push([i, column]);
            }
        }
        let possibleList2 = [];
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 2;
                break;
            }
            else {
                possibleList2.push([i, column]);
            }
        }
        let possibleList3 = [];
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[row][i] !== "r" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 3;
                break;
            }
            else {
                possibleList3.push([row, i]);
            }
        }
        let possibleList4 = [];
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] !== "r" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 4;
                break;
            }
            else {
                possibleList4.push([row, i]);
            }
        }
        let possibleList5 = [];
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 5;
                break;
            }
            else {
                possibleList5.push([i, j]);
            }
        }
        let possibleList6 = [];
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 6;
                break;
            }
            else {
                possibleList6.push([i, j]);
            }
        }
        let possibleList7 = [];
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 7;
                break;
            }
            else {
                possibleList7.push([i, j]);
            }
        }
        let possibleList8 = [];
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 8;
                break;
            }
            else {
                possibleList8.push([i, j]);
            }
        }
        let squares = [            
            [row-1,column],
            [row+1,column],
            [row,column-1],
            [row,column+1],
            [row-1,column+1],
            [row-1,column-1],
            [row+1,column+1],
            [row+1,column-1]
        ];
        for(let square of squares){
            if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                continue;
            }
            if(chessboard[square[0]][square[1]] === "k"){
                
                isInDanger = true;
                checkingPiecesLocation.push([square[0], square[1]]);
            }
        }
        switch (rayId){
            case 1:
                possibleList = structuredClone(possibleList1);
                break;
            case 2:
                possibleList = structuredClone(possibleList2);
                break;
            case 3:
                possibleList = structuredClone(possibleList3);
                break;
            case 4:
                possibleList = structuredClone(possibleList4);
                break;
            case 5:
                possibleList = structuredClone(possibleList5);
                break;
            case 6:
                possibleList = structuredClone(possibleList6);
                break;
            case 7:
                possibleList = structuredClone(possibleList7);
                break;
            case 8:
                possibleList = structuredClone(possibleList8);
                break;
        }
    }
    else if(color === "black"){
        if(chessboard?.[row+1]?.[column+1] === "P"){
                isInDanger = true;
                checkingPiecesLocation.push([row+1, column+1]);
        }
        else if(chessboard?.[row+1]?.[column-1] === "P"){
                isInDanger = true;
                checkingPiecesLocation.push([row+1, column-1]);
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "N"){
                
                isInDanger = true;
                checkingPiecesLocation.push([possibleRow, possibleColumn]);
            }
        }
        let possibleList1 = [];
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 1;
                break;
            }
            else {
                possibleList1.push([i, column]);
            }
        }
        let possibleList2 = [];
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, column]);
                rayId = 2;
                break;
            }
            else {
                possibleList2.push([i, column]);
            }
        }
        let possibleList3 = [];
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 3;
                break;
            }
            else {
                possibleList3.push([row, i]);
            }
        }
        let possibleList4 = [];
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([row, i]);
                rayId = 4;
                break;
            }
            else {
                possibleList4.push([row, i]);
            }
        }
        let possibleList5 = [];
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 5;
                break;
            }
            else {
                possibleList5.push([i, j]);
            }
        }
        let possibleList6 = [];
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 6;
                break;
            }
            else {
                possibleList6.push([i, j]);
            }
        }
        let possibleList7 = [];
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 7;
                break;
            }
            else {
                possibleList7.push([i, j]);
            }
        }
        let possibleList8 = [];
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                
                isInDanger = true;
                checkingPiecesLocation.push([i, j]);
                rayId = 8;
                break;
            }
            else {
                possibleList8.push([i, j]);
            }
        }
        let squares = [            
            [row-1,column],
            [row+1,column],
            [row,column-1],
            [row,column+1],
            [row-1,column+1],
            [row-1,column-1],
            [row+1,column+1],
            [row+1,column-1]
        ];
        for(let square of squares){
            if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                continue;
            }
            if(chessboard[square[0]][square[1]] === "K"){
                
                isInDanger = true;
                checkingPiecesLocation.push([square[0], square[1]]);
            }
        }
        switch (rayId){
            case 1:
                possibleList = structuredClone(possibleList1);
                break;
            case 2:
                possibleList = structuredClone(possibleList2);
                break;
            case 3:
                possibleList = structuredClone(possibleList3);
                break;
            case 4:
                possibleList = structuredClone(possibleList4);
                break;
            case 5:
                possibleList = structuredClone(possibleList5);
                break;
            case 6:
                possibleList = structuredClone(possibleList6);
                break;
            case 7:
                possibleList = structuredClone(possibleList7);
                break;
            case 8:
                possibleList = structuredClone(possibleList8);
                break;
        }
    }
    if(isInDanger){
        return {result: true, blockableSquares: possibleList, checkingPiecesList: checkingPiecesLocation};
    }
    else {
        return {result: false};
    }
}
// function isCheckmate(kingObj){
    // MUST BE A KING OBJECT RETURNED BY getKingsPosition();
    /* Reminder of what a king object looks like:
        {color: color, position: [row, column]}
    */
//    let row = kingObj.position[0];
//    let column = kingObj.position[1];
//    let squares = [            
//         [row-1,column],
//         [row+1,column],
//         [row,column-1],
//         [row,column+1],
//         [row-1,column+1],
//         [row-1,column-1],
//         [row+1,column+1],
//         [row+1,column-1]
//     ];
//     let color = kingObj.color;  
//     for(let square of squares){
//         let possibleRow = square[0];
//         let possibleColumn = square[1];
//         if (possibleRow < 0 || possibleRow > 7 || possibleColumn < 0 || possibleColumn > 7) {
//             console.log("out of board: " + possibleRow, possibleColumn);
//             continue;
//         }
//         let tempBoard = chessboard.map(row => [...row]);
//         tempBoard[row][column] = ' ';
//         tempBoard[possibleRow][possibleColumn] = color === "white" ? "K" : "k";
//         let tempDetailedBoard = detailedChessboard.map(row => [...row]);
//         tempDetailedBoard[row][column] = ' ';
//         tempDetailedBoard[possibleRow][possibleColumn] = detailedChessboard[row][column]
//         if(detailedChessboard[possibleRow]?.[possibleColumn]?.color === color){
//             continue;
//         }
//         else if(!isKingInDangerFakeBoard({color: color, position: [possibleRow, possibleColumn]}, tempBoard, tempDetailedBoard).result){
//             console.log("safe square found!");
//             console.log(tempBoard);
//             console.log(possibleRow, possibleColumn);
//             return false;
//         }
//         else {
//             console.log("dangerous sqaure! " + possibleRow, possibleColumn);
//         }
//     }
//     // VERY IMPORTANT, IMPLEMENT SQUARE CAPTURABILITY/BLOCKABILITY CHECKING HERE:
//     if(isKingInDanger(kingObj).checkingPiecesList.length === 1){
//         let possibleList = isKingInDanger(kingObj).blockableSquares;
//         console.log("blockable squares: ", possibleList);
//         if(possibleList && possibleList.length > 0){
//             for(let index of possibleList){
//                 if(isSquareAccessible(index[0], index[1], color, false, "block")){
//                     console.log("SQUARE BLOACKABLE: " + index)
//                     return false;
//                 }
//             }
//         }
//         let checkingPieceIndex = isKingInDanger(kingObj).checkingPiecesList[0];
//         if(isSquareAccessible(checkingPieceIndex[0], checkingPieceIndex[1], color, true, "capture")){
//             return false;
//         }
//     }
//     if(isKingInDanger(kingObj).result){
//         return true;
//     } else {
//         return false;
//     }
// }
function isCheckmate(potentialLoser){
    // This is what showLegalMoves should return:
    // return {
    //     captures: [[a, b], [c, d], [e, f]],
    //     moves: [[g, h], [i, j], [k, l]]
    // };
    let moves = [];
    for(let i=0;i<8;i++){
        for(let j=0;j<8;j++){
            if(detailedChessboard[i][j].color !== potentialLoser || chessboard[i][j] === ' '){
                continue;
            }
            else {
                let legalMovesArr = showLegalMoves(i, j, chessboard[i][j].toUpperCase()===chessboard[i][j]?"w"+chessboard[i][j].toLowerCase():"b"+chessboard[i][j]);
                for(let [r, c] of legalMovesArr.captures){
                    moves.push([r, c]);
                }
                for(let [r, c] of legalMovesArr.moves){
                    moves.push([r, c]);
                }
            }
        }
    }
    if(moves.length === 0){
        return true;
    }
    else {
        return false;
    }
}
function isSquareAccessible(row, column, byWho, withKing, accessibleHow){
    if(byWho === "black"){
        if(accessibleHow === "block"){
            if(chessboard?.[row-1]?.[column] === "p" || (chessboard?.[row-2]?.[column] === "p" && detailedChessboard?.[row-2]?.[column]?.hasPawnMoved === false)){
                return true;
            }
        }
        else {
            if(chessboard?.[row-1]?.[column-1] === "p" || chessboard?.[row-1]?.[column+1] === "p"){
                return true;
            }
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "n"){
                return true;
            }
        }
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                return true;
            }
        }
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[i][column] !== "r" && chessboard[i][column] !== "q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "r" || chessboard[i][column] === "q"){
                return true;
            }
        }
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[row][i] !== "b" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                return true;
            }
        }
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[row][i] !== "b" && chessboard[row][i] !== "q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "r" || chessboard[row][i] === "q"){
                return true;
            }
        }
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                return true;
            }
        }
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                return true;
            }
        }
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                return true;
            }
        }
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "b" && chessboard[i][j] !== "q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "b" || chessboard[i][j] === "q"){
                return true;
            }
        }
        if(withKing){    
            let squares = [            
                [row-1,column],
                [row+1,column],
                [row,column-1],
                [row,column+1],
                [row-1,column+1],
                [row-1,column-1],
                [row+1,column+1],
                [row+1,column-1]
            ];
            for(let square of squares){
                if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                    continue;
                }
                if(chessboard[square[0]][square[1]] === "k"){
                    
                    return true;
                }
            }
        }
        return false;
    }
    else if(byWho === "white"){
        if(accessibleHow === "block"){
            if(chessboard?.[row+1]?.[column] === "P" || (chessboard?.[row+2]?.[column] === "P" && detailedChessboard?.[row+2]?.[column]?.hasPawnMoved === false)){
                return true;
            }
        }
        else {
            if(chessboard?.[row+1]?.[column-1] === "P" || chessboard?.[row+1]?.[column+1] === "P"){
                return true;
            }
        }
        knight: for(let i=0;i<knightLegalSquares(row, column).length;i++){
            let possibleRow = knightLegalSquares(row, column)[i][0];
            let possibleColumn = knightLegalSquares(row, column)[i][1];
            if(chessboard[possibleRow][possibleColumn] === "N"){
                
                return true;
            }
        }
        up : for(let i=row-1;i>=0;--i){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                return true;
            }
        }
        down : for(let i=row+1;i<=7;i++){
            if(chessboard[row][i] !== "R" && chessboard[row][i] !== "Q" && chessboard[row][i] !== ' '){
                break;
            }
            else if(chessboard[i][column] === "R" || chessboard[i][column] === "Q"){
                return true;
            }
        }
        left : for(let i=column-1;i>=0;--i){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                return true;
            }
        }
        right : for(let i=column+1;i<=7;i++){
            if(chessboard[i][column] !== "R" && chessboard[i][column] !== "Q" && chessboard[i][column] !== ' '){
                break;
            }
            else if(chessboard[row][i] === "R" || chessboard[row][i] === "Q"){
                return true;
            }
        }
        upRight : for(let i=row-1,j=column+1;i>=0 && j<=7;--i,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                return true;
            }
        }
        downRight : for(let i=row+1,j=column+1;i<=7 && j<=7;i++,j++){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                return true;
            }
        }
        upLeft : for(let i=row-1,j=column-1;i>=0 && j>=0;--i,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                return true;
            }
        }
        downLeft : for(let i=row+1,j=column-1;i<=7 && j>=0;i++,--j){
            if(chessboard[i][j] !== "B" && chessboard[i][j] !== "Q" && chessboard[i][j] !== ' '){
                break;
            }
            else if(chessboard[i][j] === "B" || chessboard[i][j] === "Q"){
                return true;
            }
        }
        if(withKing){    
            let squares = [            
                [row-1,column],
                [row+1,column],
                [row,column-1],
                [row,column+1],
                [row-1,column+1],
                [row-1,column-1],
                [row+1,column+1],
                [row+1,column-1]
            ];
            for(let square of squares){
                if (square[0] < 0 || square[0] > 7 || square[1] < 0 || square[1] > 7) {
                    continue;
                }
                if(chessboard[square[0]][square[1]] === "K"){
                    
                    return true;
                }
            }
        }
        return false;
    }
}
function isDraw(currentTurn, piece, isCapture){
    console.log(piece);
    // draw by insufficent material
    let piecesOtherThanKing = [];
    for(let i=0;i<8;i++){
        for(let j=0;j<8;j++){
            if(chessboard[i][j] !== ' ' && chessboard[i][j].toLowerCase() !== "k"){
                piecesOtherThanKing.push(chessboard[i][j]);
            }
        }
    }
    console.log(piecesOtherThanKing);
    if(piecesOtherThanKing.length === 0){
        return {result: true, method: "insufficent material"}
    }
    else if(piecesOtherThanKing.length === 1){
        if(piecesOtherThanKing[0].toLowerCase() !== "q" && piecesOtherThanKing[0].toLowerCase() !== "r" && piecesOtherThanKing[0].toLowerCase() !== "p"){
            return {result: true, method: "insufficent material"};
        }
    }
    // draw by threefold repetition

    function getPositionKey(currentTurn, moves) {
        moves.sort();
        return (
            chessboard
                .map(row => row.join(""))
                .join("/") +
            "|" +
            currentTurn +
            "|" +
            moves.map(row => row.join(",")).join("-")
        );
    }
    let moves = [];
    for(let i=0;i<8;i++){
        for(let j=0;j<8;j++){
            let legalMovesArr = showLegalMoves(i, j, chessboard[i][j].toUpperCase()===chessboard[i][j]&&chessboard[i][j]!==' '?"w"+chessboard[i][j].toLowerCase():"b"+chessboard[i][j]);
            for(let [r, c] of legalMovesArr.captures){
                moves.push([chessboard[i][j], r, c]);
            }
            for(let [r, c] of legalMovesArr.moves){
                moves.push([chessboard[i][j], i, j, r, c]);
            }
        }
    }
    let key = getPositionKey(currentTurn, moves);

    positionHistory.set(
        key,
        (positionHistory.get(key) ?? 0) + 1
    );
    for(let occurrences of positionHistory.values()){
        if(occurrences>=3){
            return {result: true, method: "threefold repetition"};
        }
    }
    // 50 move rule
    if (piece.toLowerCase() === 'p' || isCapture) {
        halfmoveClock = 0;
    } 
    else {
        halfmoveClock++;
    }
    if(halfmoveClock >= 100){
        return {result: true, method: "the 50 move rule"};
    }
    return {result: false};
}
const sounds = {
    start: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/game-start.mp3",
    end: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/game-end.mp3",
    capture: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/capture.mp3",
    castle: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/castle.mp3",
    movewhite: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-self.mp3",
    moveblack: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-opponent.mp3",
    check: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-check.mp3",
    promotion: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/promote.mp3",
    illegal: "http://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/illegal.mp3"
}
function updateMoveNo(){
    for(let i=0;i<8;i++){
        for(let j=0;j<8;j++){
            if(detailedChessboard[i][j]?.moveNo > 0){
                detailedChessboard[i][j].moveNo++;
            }
        }
    }
}
function playSound(sound){
    if(sound === "checkmate"){
        const audio = new Audio();
        audio.src = sounds["check"];
        audio.play();
        setTimeout(() => playSound("end"), 350);
        return;
    }
    if(sound === "capture end"){
        const audio = new Audio();
        audio.src = sounds["capture"];
        audio.play();
        setTimeout(() => playSound("end"), 350);
        return;
    }
    const audio = new Audio();
    audio.src = sounds[sound];
    audio.play();
}
let squares = document.querySelectorAll(".square");
function boardToNotation(isCapture, piece, destIndexArr, originIndexArr){
    console.log("destinationIndexArray: " + destIndexArr);
    if(!piece){
        logError(105, "user clicked on empty square");
        return;
    }
    let files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    let file = files[destIndexArr[0]];
    pieceColumn = files[originIndexArr[1]];
    let rank = 8 - Number(destIndexArr[1]);
    let notation;
    if(isCapture){
        if(piece === "P"){
            if(rank === 8){
                notation = pieceColumn + "x" + file + rank + "=" + prompt("New piece? (ONLY Q, R, N OR B)");
            }
            else {
                notation = pieceColumn + "x" + file + rank;
            }
        }
        else if (piece === "p") {
            console.log(rank);
            if(rank === 1){
                notation = pieceColumn + "x" + file + rank + "=" + prompt("New piece? (ONLY Q, R, N OR B)");
            }
            else {
                notation = pieceColumn + "x" + file + rank;
            }
        }
        else {
            notation = piece.toUpperCase() + "x" + file + rank;
        }
    }
    else {
        if(piece === "P"){
            if(rank === 8){
                notation = file + rank + "=" + prompt("New piece? (ONLY Q, R, N OR B)");
            }
            else {
                notation = file + rank;
            }
        }
        else if (piece === "p") {
            if(rank === 1){
                notation = file + rank + "=" + prompt("New piece? (ONLY Q, R, N OR B)");
            }
            else {
                notation = file + rank;
            }
        }
        else {
            notation = piece.toUpperCase() + file + rank;
        }
    }
    if((notation === "Kg1" && chessboard[7][4] === "K") || (notation === "Kg8" && chessboard[0][4] === "k")){
        notation = "O-O";
    }
    else if((notation === "Kc1" && chessboard[7][4] === "K") || (notation === "Kc8" && chessboard[0][4] === "k")){
        notation = "O-O-O";
    }
    console.log("boardToNotation output: ", {
        notation: notation,
        oRow: parseInt(originIndexArr[0]),
        oColumn: parseInt(originIndexArr[1])
    });
    return {
        notation: notation,
        oRow: parseInt(originIndexArr[0]),
        oColumn: parseInt(originIndexArr[1])
    };
}
let isClicked = false;
let lastClickedSquare;
let lastBgColor;
let isCaptureOnBoard = false;
let movingPieceColumn;
let movingPieceRow;
let availableMovesObj;
function addEventListeners(){
    renderBoard(chessboard);
    for(let square of squares){
        square.addEventListener("click", e => {
            if(hasGameStarted && !hasGameEnded){
                if(!isClicked){
                    if(!lastClickedSquare){
                        lastBgColor = e.target.style.backgroundColor;
                        e.target.style.backgroundColor = "#ffd015";
                        isClicked = true;
                        lastClickedSquare = e.target;
                        movingPieceColumn = e.target.parentElement.classList[e.target.parentElement.classList.length-1];
                        movingPieceRow = e.target.parentElement.parentElement.classList[e.target.parentElement.parentElement.classList.length-1];
                        let movingPiece; try {movingPiece = lastClickedSquare.src[lastClickedSquare.src.length-6] + lastClickedSquare.src[lastClickedSquare.src.length-5]} catch {movingPiece = null}
                        availableMovesObj = showLegalMoves(movingPieceRow, movingPieceColumn, movingPiece)
                        displayLegalMoves(availableMovesObj);
                    }
                }
                else {
                    if(lastClickedSquare === e.target){
                        e.target.style.backgroundColor = lastBgColor;
                        isClicked = false;
                        lastClickedSquare = null;
                        displayLegalMoves(availableMovesObj);
                        availableMovesObj = "";
                    }
                    else {
                        if(e.target.classList[0] === "white" || e.target.classList[0] === "black"){
                            isCaptureOnBoard = true;
                            let destinationIndex = [e.currentTarget.classList[e.currentTarget.classList.length-2], e.currentTarget.parentElement.classList[e.currentTarget.parentElement.classList.length-1]];
                            let movingPiece; try {movingPiece = lastClickedSquare.src[lastClickedSquare.src.length-6]==='w'?lastClickedSquare.src[lastClickedSquare.src.length-5].toUpperCase():lastClickedSquare.src[lastClickedSquare.src.length-5].toLowerCase()} catch {movingPiece = null}
                            boardNotation = boardToNotation(true, movingPiece, destinationIndex, [movingPieceRow, movingPieceColumn]);
                            displayLegalMoves(availableMovesObj);
                            mainFunction(boardNotation);
                        }
                        else {
                            let destinationIndex = [e.target.classList[e.target.classList.length-2]==="dark"||e.target.classList[e.target.classList.length-2]==="light"?e.target.classList[e.target.classList.length-1]:e.target.classList[e.target.classList.length-2], e.target.parentElement.classList[e.target.parentElement.classList.length-1]];
                            console.log(destinationIndex);
                            let movingPiece; try {movingPiece = lastClickedSquare.src[lastClickedSquare.src.length-6]==='w'?lastClickedSquare.src[lastClickedSquare.src.length-5].toUpperCase():lastClickedSquare.src[lastClickedSquare.src.length-5].toLowerCase()} catch {movingPiece = null}
                            boardNotation = boardToNotation(false, movingPiece, destinationIndex, [movingPieceRow, movingPieceColumn]);
                            displayLegalMoves(availableMovesObj);
                            mainFunction(boardNotation);
                        }
                        isClicked = false;
                        lastClickedSquare = null;
                        movingPieceColumn = null;
                    }
                }
            }
        });
        square.id = "notRightClicked";
        square.addEventListener("contextmenu", e => {
            e.preventDefault();
            if(e.currentTarget.id === "notRightClicked"){
                e.currentTarget.style.backgroundColor = e.currentTarget.classList.contains("dark") ? "#fd3434" : "#ff5050";
                square.id = "";
            }
            else {
                e.currentTarget.style.backgroundColor = e.currentTarget.classList.contains("dark") ? "#7f4d08" : "#ffb753";
                square.id = "notRightClicked";
            }
        });
    }
}
function boardToFEN(){
    let result = "";
    for(let i=0;i<8;i++){
        let emptySpaceCounter = 0;
        let resultArr = [];
        for(let j=0;j<8;j++){
            if(chessboard[i][j] === ' '){
                emptySpaceCounter++;
            }
            else {
                emptySpaceCounter>0?resultArr.push(emptySpaceCounter):'';
                resultArr.push(chessboard[i][j]);
                emptySpaceCounter = 0;
            }
        }
        emptySpaceCounter>0?resultArr.push(emptySpaceCounter):'';
        result += (resultArr.join("") + (i<7?"/":""));
    }

    let activeColor = turnDecider(moveNum) === "white" ? "w" : "b";
    result += ` ${activeColor}`

    let castling = '';
    if(
        chessboard[7][4] === "K" &&
        chessboard[7][7] === "R" &&
        !detailedChessboard[7][4]?.hasMoved &&
        !detailedChessboard[7][7]?.hasMoved
    ){
        castling += "K";
    }
    if(
        chessboard[7][4] === "K" &&
        chessboard[7][0] === "R" &&
        !detailedChessboard[7][4]?.hasMoved &&
        !detailedChessboard[7][0]?.hasMoved
    ){
        castling += "Q";
    }
    if(
        chessboard[0][4] === "k" &&
        chessboard[0][7] === "r" &&
        !detailedChessboard[0][4]?.hasMoved &&
        !detailedChessboard[0][7]?.hasMoved
    ){
        castling += "k";
    }
    if(
        chessboard[0][4] === "k" &&
        chessboard[0][0] === "r" &&
        !detailedChessboard[0][4]?.hasMoved &&
        !detailedChessboard[0][0]?.hasMoved
    ){
        castling += "q";
    }
    if(castling === ""){
        castling = "-";
    }
    result += ` ${castling}`;
    
    let enPassant = "-";
    for(let i = 0; i < 8; i++){
        for(let j = 0; j < 8; j++){
            if(
                chessboard[i][j] === "P" &&
                detailedChessboard[i][j].moveNo === 2 &&
                i === 4
            ){
                enPassant = String.fromCharCode(97 + j) + "3";
            }
            else if(
                chessboard[i][j] === "p" &&
                detailedChessboard[i][j].moveNo === 2 &&
                i === 3
            ){
                enPassant = String.fromCharCode(97 + j) + "6";
            }
        }
    }
    result += ` ${enPassant}`;

    result += ` ${halfmoveClock}`;
    
    let fullmoveNumber = Math.ceil(moveNum / 2);

    result += ` ${fullmoveNumber}`;
    return result;
}
let moveNum = 1;
async function askStockfish(std) {
    let fen = boardToFEN();
    return new Promise(resolve => {
        stockfish.onmessage = function(event) {
            console.log(event.data);
            if (event.data.startsWith("bestmove")) {
                let uciMove = event.data.split(" ")[1];
                let oRow = 8 - Number(uciMove[1]);
                let oColumn = uciMove.charCodeAt(0) - 97;
                let piece = chessboard[oRow][oColumn].toUpperCase();
                let destRow = 8 - Number(uciMove[3]);
                let destColumn = uciMove.charCodeAt(2) - 97;
                let destPiece = chessboard[destRow][destColumn];
                let isDestPiece = destPiece === ' ' ? '' : 'x';
                notation = ((piece==="P"?isDestPiece==='x'?uciMove[0]:'':piece) + isDestPiece + uciMove.slice(2)).trim();
                let stockfishOutputObj = {
                    notation:   (notation === "Kc8" && chessboard[0][4] === "k") || (notation === "Kc1" && chessboard[7][4] === "K")
                                    ? "O-O-O"
                                    : (notation === "Kg8" && chessboard[0][4] === "k") || (notation === "Kg1" && chessboard[7][4] === "K")
                                        ? "O-O"
                                        : (notation[1] === "1" || notation[1] === "8") && notation.length === 3
                                            ? notation[0] + notation[1] + "=" + notation[2].toUpperCase()
                                            : notation,
                    oRow: oRow,
                    oColumn: oColumn
                };
                console.log(stockfishOutputObj);
                resolve(stockfishOutputObj);
            }
        };
        stockfish.postMessage(`position fen ${fen}`);
        stockfish.postMessage(`go depth ${std}`);
    });
}
document.getElementById("board").addEventListener("contextmenu", e => e.preventDefault());
let moveParagraph = document.getElementById("writeWhosTurnItIsHEREAndOnlyHERE!!!");
let lastBoard;
let lastDetailedBoard;
const darkSquares = document.querySelectorAll(".dark");
const lightSquares = document.querySelectorAll(".light");
const images = document.querySelectorAll("img");
function takeTurn(move, whosTurn, indexedMove, legalMoveObj) {
    if (move) {
        destLoc(indexedMove, legalMoveObj, whosTurn);
        if(whosTurn === "white"){
            isCheck = isKingInDanger(getKingsPosition("black")).result;
            let drawObj = isDraw(whosTurn, indexedMove?.piece?indexedMove.piece:whosTurn==="white"?"K":"k", indexedMove.isCapture);
            console.log("draw object: ",drawObj);
            if(drawObj.result){
                return { draw: drawObj.method, isCheck: isCheck } ;
            }
            else if(isKingInDanger(getKingsPosition("white")).result){
                logError(-1);
                logError(100, "white left his king hanging.");
                return {illegal: true};
            }
            else if(isCheck){
                if (isCheckmate("black")) {
                    return { winner: whosTurn, isCheck: true };
                }
            }
            else if(!isCheck && isCheckmate("black")){
                return { draw: "stalemate", isCheck: false };
            }
        }
        else if(whosTurn === "black"){
            isCheck = isKingInDanger(getKingsPosition("white")).result;
            let drawObj = isDraw(whosTurn, indexedMove?.piece?indexedMove.piece:whosTurn==="white"?"K":"k", indexedMove.isCapture);
            console.log("draw object: ",drawObj);
            if(drawObj.result){
                return { draw: drawObj.method, isCheck: isCheck };
            }
            else if(isKingInDanger(getKingsPosition("black")).result){
                logError(-1);
                logError(101, "black left his king hanging.");
                return {illegal: true};
            }
            else if(isCheck){
                if (isCheckmate("white")) {
                    return { winner: whosTurn, isCheck: true };
                }
            }
            else if(!isCheck && isCheckmate("white")){
                return { draw: "stalemate", isCheck: false };
            }
        }
        console.log(chessboard);
        console.log("Detailed chessboard: ", detailedChessboard);
        return {isCheck: isCheck}
    }
}
function fullFunction(boardObj){
    try {
        move = boardObj.notation;
        let isCheck;
        errorElement.textContent = "";

        whosTurn = turnDecider(moveNum);

        if(!move){
            return;
        }

        let indexedMove = notationToIndex(move, whosTurn, boardObj.oRow, boardObj.oColumn);
        /* Here's what it looks like: 
        {
            piece: piece,
            destinationFile: column,
            originFile: oColumn,
            originRank: oRow,
            destinationRank: row,
            isCheck: isCheck,
            isCapture: isCapture,
            isCastle: false,
            isShortCastle: false,
            isLongCastle: false,
            newPiece: newPiece ?? null,
            notation: notation
        };
        */
        if(!indexedMove){
            return; // invalid notation, don't continue
        }

        let legalMove = isMoveLegal(indexedMove, whosTurn);
        /* {
            isValid: isValid,
            removeRow: originalPieceRow,
            removeColumn: originalPieceColumn,
            newPiece: newPiece,
            ambiguityObj: {validity: false}
        } */
        console.log("isMoveLegal output: ", legalMove);
        let turnResult;
        if(legalMove.isValid){
            lastBoard = chessboard.map(row => [...row]);
            lastDetailedBoard = structuredClone(detailedChessboard);
            console.log(lastBoard);
            turnResult = takeTurn(move, whosTurn, indexedMove, legalMove);
            console.log("turnResult: ", turnResult);
            isCheck = turnResult.isCheck;
            if (turnResult && turnResult.illegal) {
                chessboard = lastBoard.map(row => [...row]);
                detailedChessboard = structuredClone(lastDetailedBoard);
                renderBoard(chessboard);
                console.log(chessboard);
                playSound("illegal");
                return; // Illegal move (king left in check)
            }
            if(turnResult && turnResult.draw){
                mainMsg.textContent = `Draw by ${turnResult.draw}`;
                recordMoveNotation(indexedMove, isCheck, false, legalMove.ambiguityObj);
                indexedMove.isCapture?playSound("capture end"):playSound("end");
                hasGameEnded = true;
                return;
            }
            if(turnResult && turnResult.winner){
                mainMsg.textContent = `We have a winner. Winner is: ${turnResult.winner.toUpperCase()}`;
                recordMoveNotation(indexedMove, false, true, legalMove.ambiguityObj);
                playSound("checkmate");
                hasGameEnded = true;
                return;
            }
            moveNum++;
            recordMoveNotation(indexedMove, isCheck, null, legalMove.ambiguityObj);
            if(isCheck){
                console.log("playing sound check");
                playSound("check");
            }
            else if(legalMove.newPiece){
                console.log("playing sound promotion");
                playSound("promotion");
            }
            else if(indexedMove.isCapture || legalMove?.EP?.isEP){
                console.log("playing sound capture");
                playSound("capture");
            }
            else if(indexedMove.isCastle){
                console.log("playing sound castle");
                playSound("castle");
            }
            else {
                console.log("playing sound move");
                playSound("move"+whosTurn)
            }
            moveParagraph.textContent = `${turnDecider(moveNum)==="white"?"WHITE":"STOCKFISH"} to move`;
            console.log(Array.from(positionHistory).at(-1)[0]);
            updateMoveNo();
        }
        else{
            playSound("illegal")
            logError(0);
        }

    }
    catch(error){
        console.error("No ACTUALLY, unexpected backend error:", error);
    }
}
let theme = localStorage.getItem("theme");
const themeBtn = document.getElementById("theme-toggle");
const indexesBtn = document.getElementById("indexes-toggle");
let indexes = "letters";
const body = document.querySelector("body");

if (theme === "dark") {
    body.classList.add("darkTheme");
    themeBtn.textContent = "Light!";
} else {
    body.classList.remove("darkTheme");
    themeBtn.textContent = "Dark!";
}

themeBtn.addEventListener("click", () => {
    if (theme === "dark") {
        localStorage.setItem("theme", "light");
        themeBtn.textContent = "Dark!";
        body.classList.remove("darkTheme");
        theme = "light";
    } else {
        localStorage.setItem("theme", "dark");
        themeBtn.textContent = "Light!";
        body.classList.add("darkTheme");
        theme = "dark";
    }
});

indexesBtn.addEventListener("click", () => {
    if(indexes === "letters"){
        indexes = "numbers";
        indexesBtn.textContent = "Show letters"
        document.querySelectorAll(".row").forEach( curr => {
            let index = 8-parseInt(curr.children[0].textContent)
            curr.children[0].textContent = isNaN(index) ? "" : index;
        });
        const letters = ["a", "b", "c", "d", "e", "f", "g", "h"];
        [...document.querySelector(".letters-row").children].forEach(curr => {
            let index = letters.indexOf(curr.textContent);
            curr.textContent = index === -1 ? "" : index;
        });
    }
    else {
        indexes = "letters";
        indexesBtn.textContent = "Show indexes"
        document.querySelectorAll(".row").forEach( curr => {
            let index = 8-parseInt(curr.children[0].textContent);
            curr.children[0].textContent = isNaN(index) ? "" : index;
        });
        const letters = ["a", "b", "c", "d", "e", "f", "g", "h"];
        [...document.querySelector(".letters-row").children].forEach(curr => {
            curr.textContent = letters[curr.textContent];
        });
    }
});
let thinkingDiv = document.getElementById("thinking-animation");
let thinkingP = document.getElementById("thinking-text");
let depth;
async function mainFunction(boardObj){
    depth = depth?depth:Number(document.getElementById("st-d").value);
    fullFunction(boardObj);
    thinkingP.textContent = "Thinking...";
    thinkingDiv.style.animation = "thinking 4s infinite linear";
    let stockfishOutputObj = await askStockfish(depth);
    thinkingP.textContent = "";
    thinkingDiv.style.animation = "none";
    fullFunction(stockfishOutputObj);
}
async function stockfishLoop(st1d, st2d){
    while(!hasGameEnded && !hasStopped){
        let move;
        thinkingP.textContent = "Thinking...";
        thinkingDiv.style.animation = "thinking 4s infinite linear";
        move = await askStockfish(moveNum%2===0?st2d:st1d);
        thinkingP.textContent = "";
        thinkingDiv.style.animation = "none";
        fullFunction(move);  
    }
}


// const form = document.querySelector(".top");
// const moveBtn = document.getElementById("moveBtn");
// const moveInput = document.getElementById("moveInput");
// form.addEventListener("submit", event => {
//     event.preventDefault();
//     fullFunction();
// });


// NEW MAIN EVENT LISTENER:


let depthForm = document.getElementById("depth-form");
let vsStockfishForm = document.getElementById("against-stockfish-form");

document.getElementById("playBtn").addEventListener("click", () => {
    if(!hasGameStarted || (hasGameStarted && hasGameEnded)){
        vsStockfishForm.classList.toggle("hidden");
    }
});

vsStockfishForm.addEventListener("submit", e => {
    e.preventDefault();
    if(!hasGameStarted){
        playSound("start");
        hasGameStarted = true;
        addEventListeners();
        vsStockfishForm.classList.toggle("hidden");
    }
    else if(hasGameStarted && hasGameEnded){
        resetBoards();
        hasGameStarted = true;
        addEventListeners();
        vsStockfishForm.classList.toggle("hidden");
    }
})


document.getElementById("loopBtn").addEventListener("click", () => {
    if(!hasGameStarted || (hasGameStarted && hasGameEnded)){
        depthForm.classList.toggle("hidden");
    }
});

let st1d;
let st2d;
depthForm.addEventListener("submit", e => {
    e.preventDefault();
    st1d = st1d?st1d:Number(document.getElementById("st1-d").value);
    st2d = st2d?st2d:Number(document.getElementById("st2-d").value);
    if(!hasGameStarted && st1d > 0 && st2d > 0){
        playSound("start");
        hasGameStarted = true;
        stockfishLoop(st1d, st2d);
        depthForm.classList.toggle("hidden");
    }
    else {
        console.error("Invalid depth!");
    }
})

document.getElementById("stop-button").addEventListener("click", () => {
    hasStopped = true;
});