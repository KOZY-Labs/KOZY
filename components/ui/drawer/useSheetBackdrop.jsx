// Backdrop for our @gorhom/bottom-sheet drawers, rendered only while the sheet is
// open. gorhom keeps an invisible full-screen backdrop mounted while closed and
// decides its pointerEvents from the animated index; on devices whose screen
// height is a fractional dp (Galaxy S25: 891.43) a never-opened sheet's index
// settles at -0.99999998, the `<= -1` check fails and the layer swallows every
// tap in the app (gorhom/react-native-bottom-sheet#2764, unfixed upstream).
// Tracking open state from the sheet's own callbacks makes a closed drawer
// untouchable by construction. Spread the result onto <BottomSheet>.
import { useCallback, useState } from 'react';
import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';

function Backdrop(props) {
  return <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />;
}

export default function useSheetBackdrop(onClose) {
  const [isOpen, setIsOpen] = useState(false);
  return {
    // Set on the way open so the backdrop fades in with the sheet …
    onAnimate: useCallback((_from, to) => { if (to >= 0) setIsOpen(true); }, []),
    // … and cleared once it has settled closed.
    onChange: useCallback((index) => { if (index === -1) setIsOpen(false); }, []),
    onClose: useCallback(() => { setIsOpen(false); onClose?.(); }, [onClose]),
    backdropComponent: isOpen ? Backdrop : null,
  };
}
