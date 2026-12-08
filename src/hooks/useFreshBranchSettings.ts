import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@store/store";
import { BranchId, ZoduId } from "@store/slices/userSlice";
import { refreshBranchImageLinks } from "@pages/auth/loadBranchSession";

/**
 * Re-reads the branch's invoice / POS settings into Redux whenever `active`
 * turns true (a print dialog opening, the POS mounting).
 *
 * Invoice settings are loaded into Redux once per branch session, so a change
 * made on the mobile app (Invoice Type A4 ↔ thermal, template, copies…) would
 * otherwise not reach an open tab. Leaves what Redux has on failure.
 */
export function useFreshBranchSettings(active: boolean) {
  const dispatch = useAppDispatch();
  const zoduId = useAppSelector(ZoduId);
  const branchId = useAppSelector(BranchId);

  useEffect(() => {
    if (!active || !zoduId || !branchId) return;
    void refreshBranchImageLinks(dispatch, zoduId, branchId);
  }, [active, dispatch, zoduId, branchId]);
}
