"use strict";
class Piece {
    constructor(type,color) {
        if (!"PNBRQK".includes(type)) throw new Error(`Invalid piece type: ${type}`);
        if (!["w","b"].includes(color)) throw new Error(`Invalid piece color: ${color}`);
        this.type=type;
        this.color=color;
    }
    clone() {
        return new Piece(this.type,this.color);
    }
    symbol() {
        return this.color==="w"?this.type:this.type.toLowerCase();
    }
    toString() {
        return this.symbol();
    }
}
class Move {
    constructor(from,to,options={}) {
        this.from=from;
        this.to=to;
        this.piece=options.piece||null;
        this.captured=options.captured||null;
        this.promotion=options.promotion||null;
        this.isCapture=!!options.isCapture;
        this.isEnPassant=!!options.isEnPassant;
        this.isCastle=!!options.isCastle;
        this.isDoublePawnPush=!!options.isDoublePawnPush;
        this.isNull=!!options.isNull;
        this.capturedSquare=options.capturedSquare??to;
        this.san=options.san||null;
    }
    clone() {
        return new Move(this.from,this.to,{
            piece:this.piece?this.piece.clone():null,
            captured:this.captured?this.captured.clone():null,
            promotion:this.promotion,
            isCapture:this.isCapture,
            isEnPassant:this.isEnPassant,
            isCastle:this.isCastle,
            isDoublePawnPush:this.isDoublePawnPush,
            isNull:this.isNull,
            capturedSquare:this.capturedSquare,
            san:this.san
        });
    }
}
class Board {
    constructor() {
        this.squares=new Array(64).fill(null);
    }
    static initial() {
        const board=new Board();
        const backRank=["R","N","B","Q","K","B","N","R"];
        for(let file=0;file<8;file++) {
            board.set(Board.square(file,0),new Piece(backRank[file],"w"));
            board.set(Board.square(file,1),new Piece("P","w"));
            board.set(Board.square(file,6),new Piece("P","b"));
            board.set(Board.square(file,7),new Piece(backRank[file],"b"));
        }
        return board;
    }
    clone() {
        const board=new Board();
        for(let i=0;i<64;i++) board.squares[i]=this.squares[i]?this.squares[i].clone():null;
        return board;
    }
    static index(file,rank) {
        return rank*8+file;
    }
    static file(square) {
        return square%8;
    }
    static rank(square) {
        return Math.floor(square/8);
    }
    static square(file,rank) {
        return Board.index(file,rank);
    }
    static algebraicToIndex(square) {
        if(!/^[a-h][1-8]$/.test(square)) throw new Error(`Invalid square: ${square}`);
        return Board.index(square.charCodeAt(0)-97,Number(square[1])-1);
    }
    static indexToAlgebraic(index) {
        return String.fromCharCode(97+Board.file(index))+String(Board.rank(index)+1);
    }
    get(square) {
        return this.squares[typeof square==="string"?Board.algebraicToIndex(square):square]||null;
    }
    set(square,piece) {
        this.squares[typeof square==="string"?Board.algebraicToIndex(square):square]=piece;
    }
    remove(square) {
        const index=typeof square==="string"?Board.algebraicToIndex(square):square;
        const piece=this.squares[index];
        this.squares[index]=null;
        return piece;
    }
    findKing(color) {
        for(let i=0;i<64;i++) {
            const piece=this.squares[i];
            if(piece&&piece.type==="K"&&piece.color===color) return i;
        }
        return -1;
    }
    pieces(color=null) {
        const result=[];
        for(let i=0;i<64;i++) {
            const piece=this.squares[i];
            if(piece&&(!color||piece.color===color)) result.push({square:i,piece});
        }
        return result;
    }
    toFENPlacement() {
        const ranks=[];
        for(let rank=7;rank>=0;rank--) {
            let text="";
            let empty=0;
            for(let file=0;file<8;file++) {
                const piece=this.get(Board.square(file,rank));
                if(piece) {
                    if(empty){text+=empty;empty=0;}
                    text+=piece.symbol();
                } else {
                    empty++;
                }
            }
            if(empty) text+=empty;
            ranks.push(text);
        }
        return ranks.join("/");
    }
    toString() {
        const rows=[];
        for(let rank=7;rank>=0;rank--) {
            const row=[];
            for(let file=0;file<8;file++) {
                row.push(this.get(Board.square(file,rank))?.symbol()||".");
            }
            rows.push(`${rank+1} ${row.join(" ")}`);
        }
        rows.push("  a b c d e f g h");
        return rows.join("\n");
    }
}
class GameState {
    constructor() {
        this.sideToMove="w";
        this.castlingRights={K:true,Q:true,k:true,q:true};
        this.enPassantSquare=null;
        this.halfmoveClock=0;
        this.fullmoveNumber=1;
    }
    clone() {
        const state=new GameState();
        state.sideToMove=this.sideToMove;
        state.castlingRights={...this.castlingRights};
        state.enPassantSquare=this.enPassantSquare;
        state.halfmoveClock=this.halfmoveClock;
        state.fullmoveNumber=this.fullmoveNumber;
        return state;
    }
    opponent() {
        return this.sideToMove==="w"?"b":"w";
    }
    revokeCastle(color,side) {
        this.castlingRights[color==="w"?(side==="K"?"K":"Q"):(side==="K"?"k":"q")]=false;
    }
}
class MoveGenerator {
    constructor(game) {
        this.game=game;
    }
    generatePseudoLegalMoves(color=this.game.state.sideToMove) {
        const moves=[];
        for(const {square,piece} of this.game.board.pieces(color)) {
            switch(piece.type) {
                case "P": this.generatePawnMoves(square,piece,moves); break;
                case "N": this.generateKnightMoves(square,piece,moves); break;
                case "B": this.generateSlidingMoves(square,piece,moves,[[1,1],[1,-1],[-1,1],[-1,-1]]); break;
                case "R": this.generateSlidingMoves(square,piece,moves,[[1,0],[-1,0],[0,1],[0,-1]]); break;
                case "Q": this.generateSlidingMoves(square,piece,moves,[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]); break;
                case "K": this.generateKingMoves(square,piece,moves); break;
            }
        }
        return moves;
    }
    makeMove(from,to,piece,options={}) {
        const target=this.game.board.get(to);
        return new Move(from,to,{
            piece,
            captured:options.captured||target,
            promotion:options.promotion||null,
            isCapture:options.isCapture??!!target,
            isEnPassant:!!options.isEnPassant,
            isCastle:!!options.isCastle,
            isDoublePawnPush:!!options.isDoublePawnPush,
            capturedSquare:options.capturedSquare??to
        });
    }
    addPromotionMoves(from,to,piece,moves,options={}) {
        for(const promotion of ["Q","R","B","N"]) {
            moves.push(this.makeMove(from,to,piece,{...options,promotion}));
        }
    }
    generatePawnMoves(square,piece,moves) {
        const file=Board.file(square);
        const rank=Board.rank(square);
        const direction=piece.color==="w"?1:-1;
        const startRank=piece.color==="w"?1:6;
        const promotionRank=piece.color==="w"?7:0;
        const oneRank=rank+direction;
        if(oneRank>=0&&oneRank<=7) {
            const one=Board.square(file,oneRank);
            if(!this.game.board.get(one)) {
                if(oneRank===promotionRank) {
                    this.addPromotionMoves(square,one,piece,moves);
                } else {
                    moves.push(this.makeMove(square,one,piece));
                    if(rank===startRank) {
                        const two=Board.square(file,rank+direction*2);
                        if(!this.game.board.get(two)) moves.push(this.makeMove(square,two,piece,{isDoublePawnPush:true}));
                    }
                }
            }
            for(const df of [-1,1]) {
                const targetFile=file+df;
                if(targetFile<0||targetFile>7) continue;
                const target=Board.square(targetFile,oneRank);
                const targetPiece=this.game.board.get(target);
                if(targetPiece&&targetPiece.color!==piece.color&&targetPiece.type!=="K") {
                    if(oneRank===promotionRank) {
                        this.addPromotionMoves(square,target,piece,moves,{isCapture:true});
                    } else {
                        moves.push(this.makeMove(square,target,piece,{isCapture:true}));
                    }
                }
                if(this.game.state.enPassantSquare===target) {
                    const capturedSquare=Board.square(targetFile,rank);
                    const captured=this.game.board.get(capturedSquare);
                    if(captured&&captured.type==="P"&&captured.color!==piece.color) {
                        moves.push(this.makeMove(square,target,piece,{isCapture:true,isEnPassant:true,captured,capturedSquare}));
                    }
                }
            }
        }
    }
    generateKnightMoves(square,piece,moves) {
        const file=Board.file(square);
        const rank=Board.rank(square);
        const jumps=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
        for(const [df,dr] of jumps) {
            const f=file+df;
            const r=rank+dr;
            if(f<0||f>7||r<0||r>7) continue;
            const target=Board.square(f,r);
            const targetPiece=this.game.board.get(target);
            if(!targetPiece) moves.push(this.makeMove(square,target,piece));
            else if(targetPiece.color!==piece.color&&targetPiece.type!=="K") moves.push(this.makeMove(square,target,piece,{isCapture:true}));
        }
    }
    generateSlidingMoves(square,piece,moves,directions) {
        const file=Board.file(square);
        const rank=Board.rank(square);
        for(const [df,dr] of directions) {
            let f=file+df;
            let r=rank+dr;
            while(f>=0&&f<8&&r>=0&&r<8) {
                const target=Board.square(f,r);
                const targetPiece=this.game.board.get(target);
                if(!targetPiece) {
                    moves.push(this.makeMove(square,target,piece));
                } else {
                    if(targetPiece.color!==piece.color&&targetPiece.type!=="K") moves.push(this.makeMove(square,target,piece,{isCapture:true}));
                    break;
                }
                f+=df;
                r+=dr;
            }
        }
    }
    generateKingMoves(square,piece,moves) {
        const file=Board.file(square);
        const rank=Board.rank(square);
        for(let df=-1;df<=1;df++) {
            for(let dr=-1;dr<=1;dr++) {
                if(df===0&&dr===0) continue;
                const f=file+df;
                const r=rank+dr;
                if(f<0||f>7||r<0||r>7) continue;
                const target=Board.square(f,r);
                const targetPiece=this.game.board.get(target);
                if(!targetPiece) moves.push(this.makeMove(square,target,piece));
                else if(targetPiece.color!==piece.color&&targetPiece.type!=="K") moves.push(this.makeMove(square,target,piece,{isCapture:true}));
            }
        }
        this.generateCastlingMoves(square,piece,moves);
    }
    generateCastlingMoves(square,piece,moves) {
        if(piece.type!=="K") return;
        const color=piece.color;
        const rank=color==="w"?0:7;
        const kingSquare=Board.square(4,rank);
        if(square!==kingSquare) return;
        if(this.game.isSquareAttacked(square,color==="w"?"b":"w")) return;
        if(color==="w"&&this.game.state.castlingRights.K) {
            const rook=this.game.board.get(Board.square(7,rank));
            if(rook?.type==="R"&&rook.color==="w"&&!this.game.board.get(Board.square(5,rank))&&!this.game.board.get(Board.square(6,rank))&&!this.game.isSquareAttacked(Board.square(5,rank),"b")&&!this.game.isSquareAttacked(Board.square(6,rank),"b")) {
                moves.push(this.makeMove(square,Board.square(6,rank),piece,{isCastle:true}));
            }
        }
        if(color==="w"&&this.game.state.castlingRights.Q) {
            const rook=this.game.board.get(Board.square(0,rank));
            if(rook?.type==="R"&&rook.color==="w"&&!this.game.board.get(Board.square(1,rank))&&!this.game.board.get(Board.square(2,rank))&&!this.game.board.get(Board.square(3,rank))&&!this.game.isSquareAttacked(Board.square(3,rank),"b")&&!this.game.isSquareAttacked(Board.square(2,rank),"b")) {
                moves.push(this.makeMove(square,Board.square(2,rank),piece,{isCastle:true}));
            }
        }
        if(color==="b"&&this.game.state.castlingRights.k) {
            const rook=this.game.board.get(Board.square(7,rank));
            if(rook?.type==="R"&&rook.color==="b"&&!this.game.board.get(Board.square(5,rank))&&!this.game.board.get(Board.square(6,rank))&&!this.game.isSquareAttacked(Board.square(5,rank),"w")&&!this.game.isSquareAttacked(Board.square(6,rank),"w")) {
                moves.push(this.makeMove(square,Board.square(6,rank),piece,{isCastle:true}));
            }
        }
        if(color==="b"&&this.game.state.castlingRights.q) {
            const rook=this.game.board.get(Board.square(0,rank));
            if(rook?.type==="R"&&rook.color==="b"&&!this.game.board.get(Board.square(1,rank))&&!this.game.board.get(Board.square(2,rank))&&!this.game.board.get(Board.square(3,rank))&&!this.game.isSquareAttacked(Board.square(3,rank),"w")&&!this.game.isSquareAttacked(Board.square(2,rank),"w")) {
                moves.push(this.makeMove(square,Board.square(2,rank),piece,{isCastle:true}));
            }
        }
    }
    generateLegalMoves(color=this.game.state.sideToMove) {
        const pseudo=this.generatePseudoLegalMoves(color);
        const legal=[];
        for(const move of pseudo) {
            const undo=this.game.applyMove(move,false);
            const kingSquare=this.game.board.findKing(color);
            const legalMove=kingSquare!==-1&&!this.game.isSquareAttacked(kingSquare,color==="w"?"b":"w");
            this.game.undoMove(undo,false);
            if(legalMove) legal.push(move);
        }
        return legal;
    }
}
class MoveValidator {
    constructor(game) {
        this.game=game;
    }
    isLegal(move) {
        return this.game.generator.generateLegalMoves(this.game.state.sideToMove).some(candidate=>this.sameMove(candidate,move));
    }
    sameMove(a,b) {
        return a.from===b.from&&a.to===b.to&&(a.promotion||null)===(b.promotion||null);
    }
    findLegalMove(from,to,promotion=null) {
        return this.game.generator.generateLegalMoves().find(move=>move.from===from&&move.to===to&&(move.promotion||null)===promotion)||null;
    }
}
class Notation {
    static cleanSAN(san) {
        return san.trim().replace(/[!?]+/g,"").replace(/[+#]+$/,"").replace(/^0-0-0$/i,"O-O-O").replace(/^0-0$/i,"O-O");
    }
    static toUCI(move) {
        let text=Board.indexToAlgebraic(move.from)+Board.indexToAlgebraic(move.to);
        if(move.promotion) text+=move.promotion.toLowerCase();
        return text;
    }
    static fromUCI(game,uci) {
        if(!/^[a-h][1-8][a-h][1-8][qrbnQRBN]?$/.test(uci)) throw new Error(`Invalid UCI move: ${uci}`);
        const from=Board.algebraicToIndex(uci.slice(0,2));
        const to=Board.algebraicToIndex(uci.slice(2,4));
        const promotion=uci[4]?uci[4].toUpperCase():null;
        const move=game.validator.findLegalMove(from,to,promotion);
        if(!move) throw new Error(`Illegal UCI move: ${uci}`);
        return move;
    }
    static toSAN(game,move) {
        const piece=move.piece||game.board.get(move.from);
        if(!piece) throw new Error("Cannot generate SAN without a piece.");
        if(move.isCastle) {
            return move.to>move.from?Notation.finishSAN(game,move,"O-O"):Notation.finishSAN(game,move,"O-O-O");
        }
        let san=piece.type==="P"?"":piece.type;
        if(piece.type!=="P") {
            const alternatives=game.generator.generateLegalMoves().filter(other=>other.to===move.to&&other.piece?.type===piece.type&&other.piece?.color===piece.color&&other.from!==move.from);
            if(alternatives.length) {
                const sameFile=alternatives.some(other=>Board.file(other.from)===Board.file(move.from));
                const sameRank=alternatives.some(other=>Board.rank(other.from)===Board.rank(move.from));
                if(!sameFile) san+=String.fromCharCode(97+Board.file(move.from));
                else if(!sameRank) san+=String(Board.rank(move.from)+1);
                else san+=Board.indexToAlgebraic(move.from);
            }
        } else if(move.isCapture) {
            san+=String.fromCharCode(97+Board.file(move.from));
        }
        if(move.isCapture) san+="x";
        san+=Board.indexToAlgebraic(move.to);
        if(move.promotion) san+="="+move.promotion;
        return Notation.finishSAN(game,move,san);
    }
    static finishSAN(game,move,san) {
        const undo=game.applyMove(move,false);
        const opponent=game.state.sideToMove;
        const king=game.board.findKing(opponent);
        const check=king!==-1&&game.isSquareAttacked(king,game.state.sideToMove==="w"?"b":"w");
        const legal=game.generator.generateLegalMoves(opponent);
        game.undoMove(undo,false);
        if(check&&legal.length===0) san+="#";
        else if(check) san+="+";
        return san;
    }
    static fromSAN(game,san) {
        const input=Notation.cleanSAN(san);
        const legal=game.generator.generateLegalMoves();
        for(const move of legal) {
            if(Notation.cleanSAN(Notation.toSAN(game,move))===input) return move;
        }
        throw new Error(`Illegal or invalid SAN: ${san}`);
    }
    static toFEN(game) {
        const rights=["K","Q","k","q"].filter(right=>game.state.castlingRights[right]).join("")||"-";
        const ep=game.state.enPassantSquare===null?"-":Board.indexToAlgebraic(game.state.enPassantSquare);
        return `${game.board.toFENPlacement()} ${game.state.sideToMove} ${rights} ${ep} ${game.state.halfmoveClock} ${game.state.fullmoveNumber}`;
    }
    static loadFEN(game,fen) {
        const parts=fen.trim().split(/\s+/);
        if(parts.length!==6) throw new Error("FEN must contain 6 fields.");
        const [placement,side,rights,ep,halfmove,fullmove]=parts;
        const ranks=placement.split("/");
        if(ranks.length!==8) throw new Error("Invalid FEN board.");
        const board=new Board();
        for(let rank=7;rank>=0;rank--) {
            let file=0;
            for(const char of ranks[7-rank]) {
                if(/[1-8]/.test(char)) {
                    file+=Number(char);
                } else if(/[PNBRQKpnbrqk]/.test(char)) {
                    if(file>7) throw new Error("Invalid FEN rank.");
                    const color=char===char.toUpperCase()?"w":"b";
                    board.set(Board.square(file,rank),new Piece(char.toUpperCase(),color));
                    file++;
                } else {
                    throw new Error("Invalid FEN piece.");
                }
            }
            if(file!==8) throw new Error("Invalid FEN rank width.");
        }
        if(!["w","b"].includes(side)) throw new Error("Invalid FEN side.");
        game.board=board;
        game.state.sideToMove=side;
        game.state.castlingRights={K:false,Q:false,k:false,q:false};
        if(rights!=="-") {
            for(const right of rights) {
                if(!(right in game.state.castlingRights)) throw new Error("Invalid FEN castling rights.");
                game.state.castlingRights[right]=true;
            }
        }
        game.state.enPassantSquare=ep==="-"?null:Board.algebraicToIndex(ep);
        game.state.halfmoveClock=Number(halfmove);
        game.state.fullmoveNumber=Number(fullmove);
        if(!Number.isInteger(game.state.halfmoveClock)||!Number.isInteger(game.state.fullmoveNumber)) throw new Error("Invalid FEN counters.");
        game.history=[];
        game.positionHistory=new Map();
        game.recordPosition();
        return game;
    }
}
class DrawDetector {
    constructor(game) {
        this.game=game;
    }
    isInsufficientMaterial() {
        const pieces=this.game.board.pieces();
        const nonKings=pieces.filter(x=>x.piece.type!=="K");
        if(nonKings.length===0) return true;
        if(nonKings.some(x=>["P","R","Q"].includes(x.piece.type))) return false;
        if(nonKings.length===1&&["B","N"].includes(nonKings[0].piece.type)) return true;
        if(nonKings.every(x=>x.piece.type==="B")) {
            const colors=new Set(nonKings.map(x=>(Board.file(x.square)+Board.rank(x.square))%2));
            return colors.size===1;
        }
        if(nonKings.length===2&&nonKings.every(x=>x.piece.type==="N")) return true;
        return false;
    }
    repetitionCount() {
        return this.game.positionHistory.get(this.game.positionKey())||0;
    }
    isThreefoldRepetition() {
        return this.repetitionCount()>=3;
    }
    isFivefoldRepetition() {
        return this.repetitionCount()>=5;
    }
    isFiftyMoveRule() {
        return this.game.state.halfmoveClock>=100;
    }
    isSeventyFiveMoveRule() {
        return this.game.state.halfmoveClock>=150;
    }
    isDrawByAnyRule() {
        return this.isSeventyFiveMoveRule()||this.isFivefoldRepetition()||this.isInsufficientMaterial()||this.isThreefoldRepetition()||this.isFiftyMoveRule();
    }
    reasons() {
        const reasons=[];
        if(this.isSeventyFiveMoveRule()) reasons.push("75-move rule");
        if(this.isFivefoldRepetition()) reasons.push("fivefold repetition");
        if(this.isInsufficientMaterial()) reasons.push("insufficient material");
        if(this.isThreefoldRepetition()) reasons.push("threefold repetition");
        if(this.isFiftyMoveRule()) reasons.push("50-move rule");
        return reasons;
    }
}
class ChessGame {
    constructor(fen=null) {
        this.board=Board.initial();
        this.state=new GameState();
        this.generator=new MoveGenerator(this);
        this.validator=new MoveValidator(this);
        this.drawDetector=new DrawDetector(this);
        this.history=[];
        this.positionHistory=new Map();
        if(fen) Notation.loadFEN(this,fen);
        else this.recordPosition();
    }
    static fromFEN(fen) {
        return new ChessGame(fen);
    }
    opponent(color=this.state.sideToMove) {
        return color==="w"?"b":"w";
    }
    isSquareAttacked(square,byColor) {
        const file=Board.file(square);
        const rank=Board.rank(square);
        const pawnRank=rank+(byColor==="w"?-1:1);
        if(pawnRank>=0&&pawnRank<8) {
            for(const df of [-1,1]) {
                const f=file+df;
                if(f>=0&&f<8) {
                    const piece=this.board.get(Board.square(f,pawnRank));
                    if(piece?.color===byColor&&piece.type==="P") return true;
                }
            }
        }
        const knightJumps=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
        for(const [df,dr] of knightJumps) {
            const f=file+df;
            const r=rank+dr;
            if(f>=0&&f<8&&r>=0&&r<8) {
                const piece=this.board.get(Board.square(f,r));
                if(piece?.color===byColor&&piece.type==="N") return true;
            }
        }
        const diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]];
        for(const [df,dr] of diagonals) {
            let f=file+df;
            let r=rank+dr;
            while(f>=0&&f<8&&r>=0&&r<8) {
                const piece=this.board.get(Board.square(f,r));
                if(piece) {
                    if(piece.color===byColor&&(piece.type==="B"||piece.type==="Q")) return true;
                    break;
                }
                f+=df;
                r+=dr;
            }
        }
        const straights=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const [df,dr] of straights) {
            let f=file+df;
            let r=rank+dr;
            while(f>=0&&f<8&&r>=0&&r<8) {
                const piece=this.board.get(Board.square(f,r));
                if(piece) {
                    if(piece.color===byColor&&(piece.type==="R"||piece.type==="Q")) return true;
                    break;
                }
                f+=df;
                r+=dr;
            }
        }
        for(let df=-1;df<=1;df++) {
            for(let dr=-1;dr<=1;dr++) {
                if(df===0&&dr===0) continue;
                const f=file+df;
                const r=rank+dr;
                if(f>=0&&f<8&&r>=0&&r<8) {
                    const piece=this.board.get(Board.square(f,r));
                    if(piece?.color===byColor&&piece.type==="K") return true;
                }
            }
        }
        return false;
    }
    isInCheck(color=this.state.sideToMove) {
        const king=this.board.findKing(color);
        return king!==-1&&this.isSquareAttacked(king,this.opponent(color));
    }
    applyMove(move,record=true) {
        const previousBoard=this.board.clone();
        const previousState=this.state.clone();
        const previousHistoryLength=this.history.length;
        const previousPositionHistory=new Map(this.positionHistory);
        const movingPiece=this.board.get(move.from);
        if(!movingPiece) throw new Error("No piece on move origin.");
        this.board.set(move.to,movingPiece);
        this.board.set(move.from,null);
        if(move.isEnPassant) this.board.set(move.capturedSquare,null);
        if(move.promotion) this.board.set(move.to,new Piece(move.promotion,movingPiece.color));
        if(move.isCastle) {
            const rank=movingPiece.color==="w"?0:7;
            if(move.to===Board.square(6,rank)) {
                const rookSquare=Board.square(7,rank);
                const rook=this.board.get(rookSquare);
                this.board.set(Board.square(5,rank),rook);
                this.board.set(rookSquare,null);
            } else if(move.to===Board.square(2,rank)) {
                const rookSquare=Board.square(0,rank);
                const rook=this.board.get(rookSquare);
                this.board.set(Board.square(3,rank),rook);
                this.board.set(rookSquare,null);
            }
        }
        this.updateCastlingRights(move,movingPiece);
        this.state.enPassantSquare=null;
        if(move.isDoublePawnPush) {
            const direction=movingPiece.color==="w"?1:-1;
            this.state.enPassantSquare=move.from+direction*8;
        }
        if(movingPiece.type==="P"||move.isCapture||move.isEnPassant) this.state.halfmoveClock=0;
        else this.state.halfmoveClock++;
        if(movingPiece.color==="b") this.state.fullmoveNumber++;
        this.state.sideToMove=this.opponent();
        if(record) {
            this.history.push({move:move.clone(),board:previousBoard,state:previousState,positionHistory:previousPositionHistory});
            this.recordPosition();
        }
        return {move,board:previousBoard,state:previousState,positionHistory:previousPositionHistory,previousHistoryLength};
    }
    undoMove(undo,record=true) {
        this.board=undo.board;
        this.state=undo.state;
        this.positionHistory=undo.positionHistory;
        if(record) this.history.length=undo.previousHistoryLength;
        return this;
    }
    updateCastlingRights(move,piece) {
        if(piece.type==="K") {
            this.state.revokeCastle(piece.color,"K");
            this.state.revokeCastle(piece.color,"Q");
        }
        if(piece.type==="R") {
            if(piece.color==="w"&&move.from===Board.algebraicToIndex("a1")) this.state.castlingRights.Q=false;
            if(piece.color==="w"&&move.from===Board.algebraicToIndex("h1")) this.state.castlingRights.K=false;
            if(piece.color==="b"&&move.from===Board.algebraicToIndex("a8")) this.state.castlingRights.q=false;
            if(piece.color==="b"&&move.from===Board.algebraicToIndex("h8")) this.state.castlingRights.k=false;
        }
        if(move.isCapture&&!move.isEnPassant) {
            if(move.to===Board.algebraicToIndex("a1")) this.state.castlingRights.Q=false;
            if(move.to===Board.algebraicToIndex("h1")) this.state.castlingRights.K=false;
            if(move.to===Board.algebraicToIndex("a8")) this.state.castlingRights.q=false;
            if(move.to===Board.algebraicToIndex("h8")) this.state.castlingRights.k=false;
        }
    }
    positionKey() {
        const rights=["K","Q","k","q"].filter(x=>this.state.castlingRights[x]).join("")||"-";
        let ep="-";
        if(this.state.enPassantSquare!==null) {
            const epFile=Board.file(this.state.enPassantSquare);
            const epRank=Board.rank(this.state.enPassantSquare);
            const pawnRank=epRank+(this.state.sideToMove==="w"?-1:1);
            let legalEP=false;
            if(pawnRank>=0&&pawnRank<8) {
                for(const df of [-1,1]) {
                    const file=epFile+df;
                    if(file>=0&&file<8) {
                        const piece=this.board.get(Board.square(file,pawnRank));
                        if(piece?.type==="P"&&piece.color===this.state.sideToMove) legalEP=true;
                    }
                }
            }
            if(legalEP) ep=Board.indexToAlgebraic(this.state.enPassantSquare);
        }
        return `${this.board.toFENPlacement()} ${this.state.sideToMove} ${rights} ${ep}`;
    }
    recordPosition() {
        const key=this.positionKey();
        this.positionHistory.set(key,(this.positionHistory.get(key)||0)+1);
    }
    makeMove(move) {
        const legalMove=this.validator.findLegalMove(move.from,move.to,move.promotion||null);
        if(!legalMove) throw new Error("Illegal move.");
        legalMove.san=Notation.toSAN(this,legalMove);
        this.applyMove(legalMove,true);
        return legalMove;
    }
    moveUCI(uci) {
        return this.makeMove(Notation.fromUCI(this,uci));
    }
    moveSAN(san) {
        return this.makeMove(Notation.fromSAN(this,san));
    }
    undo() {
        if(!this.history.length) return null;
        const undo=this.history.pop();
        this.board=undo.board;
        this.state=undo.state;
        this.positionHistory=undo.positionHistory;
        return undo.move;
    }
    legalMoves() {
        return this.generator.generateLegalMoves();
    }
    legalMovesSAN() {
        return this.legalMoves().map(move=>Notation.toSAN(this,move));
    }
    legalMovesUCI() {
        return this.legalMoves().map(move=>Notation.toUCI(move));
    }
    isCheckmate() {
        return this.isInCheck()&&this.legalMoves().length===0;
    }
    isStalemate() {
        return !this.isInCheck()&&this.legalMoves().length===0;
    }
    isDraw() {
        return !this.isCheckmate()&&!this.isStalemate()&&this.drawDetector.isDrawByAnyRule();
    }
    gameStatus() {
        if(this.isCheckmate()) return {type:"checkmate",winner:this.opponent(),loser:this.state.sideToMove};
        if(this.isStalemate()) return {type:"stalemate",winner:null,loser:null};
        const drawReasons=this.drawDetector.reasons();
        if(drawReasons.length) return {type:"draw",reasons:drawReasons};
        if(this.isInCheck()) return {type:"check",side:this.state.sideToMove};
        return {type:"playing",side:this.state.sideToMove};
    }
    getFEN() {
        return Notation.toFEN(this);
    }
    loadFEN(fen) {
        Notation.loadFEN(this,fen);
        return this;
    }
    perft(depth) {
        if(depth<0||!Number.isInteger(depth)) throw new Error("Depth must be a non-negative integer.");
        if(depth===0) return 1;
        let nodes=0;
        for(const move of this.legalMoves()) {
            const undo=this.applyMove(move,false);
            nodes+=this.perft(depth-1);
            this.undoMove(undo,false);
        }
        return nodes;
    }
    perftDivide(depth) {
        if(depth<1) throw new Error("Depth must be at least 1.");
        const result={};
        for(const move of this.legalMoves()) {
            const uci=Notation.toUCI(move);
            const undo=this.applyMove(move,false);
            result[uci]=this.perft(depth-1);
            this.undoMove(undo,false);
        }
        return result;
    }
    historySAN() {
        return this.history.map(x=>x.move.san||Notation.toSAN(this,x.move));
    }
}
if(typeof module!=="undefined"&&module.exports) module.exports={ChessGame,Board,Piece,Move,GameState,MoveGenerator,MoveValidator,Notation,DrawDetector};
