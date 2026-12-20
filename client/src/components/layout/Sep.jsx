// A small round dot between two values. Drawn, not typed: the font's own
// middle dot sits off-centre and crowds the next word.
export default function Sep() {
  return <span aria-hidden="true" className="mx-2 inline-block size-[4px] rounded-full bg-current align-middle opacity-60" />
}
