import { useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { ChessPieceIcon } from "@/components/chess-piece";

type Props = {
  fen: string;
  label?: string;
  onSquareClick?: (square: string) => void;
  selected?: string | null;
  targets?: string[];
  orientation?: "white" | "black";
  variant?: "standard" | "tactics";
  responsiveSize?: boolean;
  animationMove?: { from: string; to: string; id: number } | null;
};

const files = "abcdefgh";

export function MiniChessboard({
  fen,
  label,
  onSquareClick,
  selected,
  targets = [],
  orientation = "white",
  variant = "standard",
  responsiveSize = true,
  animationMove = null,
}: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const board = new Chess(fen).board();
  const rows = orientation === "black" ? board.slice().reverse().map((rank) => rank.slice().reverse()) : board;
  const columns = orientation === "black" ? files.split("").reverse().join("") : files;

  useEffect(() => {
    if (variant !== "tactics" || !animationMove || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = boardRef.current;
    const sourceSquare = root?.querySelector<HTMLElement>(`[data-square="${animationMove.from}"]`);
    const destinationSquare = root?.querySelector<HTMLElement>(`[data-square="${animationMove.to}"]`);
    const piece = destinationSquare?.querySelector<HTMLElement>("[data-chess-piece]");
    if (!sourceSquare || !destinationSquare || !piece) return;

    const source = sourceSquare.getBoundingClientRect();
    const destination = destinationSquare.getBoundingClientRect();
    const deltaX = source.left - destination.left;
    const deltaY = source.top - destination.top;
    if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

    const previousPosition = piece.style.position;
    const previousZIndex = piece.style.zIndex;
    piece.style.position = "relative";
    piece.style.zIndex = "30";
    const animation = piece.animate(
      [
        { transform: `translate(${deltaX}px, ${deltaY}px)` },
        { transform: "translate(0, 0)" },
      ],
      { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    const restoreLayer = () => {
      piece.style.position = previousPosition;
      piece.style.zIndex = previousZIndex;
    };
    animation.onfinish = restoreLayer;

    return () => {
      animation.cancel();
      restoreLayer();
    };
  }, [animationMove, fen, variant]);

  return (
    <div
      ref={boardRef}
      role={onSquareClick ? "grid" : "img"}
      aria-label={label ?? "Schachbrett"}
      className={`chessboard-frame ${responsiveSize ? "chessboard-responsive-size" : ""} grid aspect-square w-full grid-cols-8 overflow-hidden shadow-xl shadow-black/20`}
    >
      {rows.flatMap((rank, row) => rank.map((piece, col) => {
        const rankNumber = orientation === "black" ? row + 1 : 8 - row;
        const square = columns[col] + rankNumber;
        const light = (row + col) % 2 === 0;
        const isTarget = targets.includes(square);
        const isLastMove = animationMove && (animationMove.from === square || animationMove.to === square);
        const squareColor = light ? "chessboard-light " : "chessboard-dark ";
        const lastMoveColor = isLastMove ? "chessboard-last-move " : "";
        const className = `relative flex aspect-square items-center justify-center ${squareColor}${lastMoveColor}${selected === square ? "ring-4 ring-inset ring-[#d2ad60] " : ""}${onSquareClick ? "cursor-pointer" : ""}`;
        const contents = (
          <>
            {piece && (
              <span data-chess-piece className="pointer-events-none relative flex h-full w-full items-center justify-center">
                <ChessPieceIcon color={piece.color} type={piece.type} />
              </span>
            )}
            {isTarget && <span aria-hidden="true" className={`pointer-events-none absolute h-3 w-3 rounded-full ${piece ? "chessboard-capture-target" : "chessboard-move-target"}`} />}
            {col === 0 && <span className={`chessboard-coordinate chessboard-coordinate--${light ? "light" : "dark"} absolute left-1 top-0.5`}>{rankNumber}</span>}
            {row === 7 && <span className={`chessboard-coordinate chessboard-coordinate--${light ? "light" : "dark"} absolute bottom-0 right-1`}>{columns[col].toUpperCase()}</span>}
          </>
        );

        return onSquareClick
          ? <button type="button" role="gridcell" aria-label={square} data-square={square} key={square} onClick={() => onSquareClick(square)} className={className}>{contents}</button>
          : <div key={square} data-square={square} className={className}>{contents}</div>;
      }))}
    </div>
  );
}
